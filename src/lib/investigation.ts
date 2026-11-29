import { z } from "zod";
import { TicketRecord, repository } from "@/db/repository";
import { SEED_POLICIES, SEED_DEPARTMENTS } from "@/db/seed-data";

export const aiInvestigationTaskSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  departmentId: z.string(),
  taskType: z.enum([
    "physical_inspection",
    "carrier_trace",
    "warehouse_inventory_audit",
    "payment_gateway_trace",
    "customer_contact",
  ]),
  instructions: z.string(),
  requiredEvidence: z.array(z.string()),
  suggestedRole: z.string(),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  deadlineHours: z.number().default(24),
  dependencies: z.array(z.string()).default([]),
});

export const aiInvestigationPlanSchema = z.object({
  ticketId: z.string(),
  ticketNumber: z.string(),
  issueSummary: z.string(),
  confirmedFacts: z.array(z.string()),
  unknownInformation: z.array(z.string()),
  likelyInvestigationAreas: z.array(z.string()),
  relevantPolicy: z.object({
    code: z.string(),
    title: z.string(),
    maxRefundAmount: z.number(),
    requiresSupervisorApproval: z.boolean(),
  }),
  recommendedDepartments: z.array(
    z.object({
      departmentId: z.string(),
      departmentName: z.string(),
      reason: z.string(),
    })
  ),
  tasks: z.array(aiInvestigationTaskSchema),
  conditionsRequiringSupervisorReview: z.array(z.string()),
  proposedNextStep: z.string(),
  confidenceScore: z.number().min(0).max(100),
});

export type AIInvestigationPlan = z.infer<typeof aiInvestigationPlanSchema>;
export type AIInvestigationTask = z.infer<typeof aiInvestigationTaskSchema>;

/**
 * Generate structured investigation plan for a canonical ticket
 */
export async function generateInvestigationPlan(
  ticket: TicketRecord
): Promise<AIInvestigationPlan> {
  const apiKey = process.env.LLM_API_KEY?.trim();
  const modelName = process.env.LLM_MODEL || "gemini-1.5-pro";

  // Match relevant company policy based on category
  const relevantPolicy =
    SEED_POLICIES.find((p) => p.category.includes(ticket.category.toLowerCase().replace(" ", "_"))) ||
    SEED_POLICIES.find((p) => p.departmentId === ticket.assignedDepartmentId) ||
    SEED_POLICIES[0];

  // Try live LLM call if API key is present
  if (apiKey) {
    try {
      const plan = await callLLMForPlan(ticket, relevantPolicy, apiKey, modelName);
      if (plan) {
        return aiInvestigationPlanSchema.parse(plan);
      }
    } catch (err) {
      console.warn("LLM API call failed or timed out, using deterministic investigation synthesizer:", err);
    }
  }

  // Deterministic rule-based investigation synthesis (guarantees schema conformance)
  return buildSynthesizedPlan(ticket, relevantPolicy);
}

/**
 * Live LLM call using Google Gemini API or compatible endpoint
 */
async function callLLMForPlan(
  ticket: TicketRecord,
  policy: typeof SEED_POLICIES[0],
  apiKey: string,
  model: string
): Promise<AIInvestigationPlan | null> {
  const prompt = `You are ResolveMate AI Resolution Teammate.
Analyze this canonical customer complaint and generate a structured JSON investigation plan.
DO NOT fabricate evidence, completed outcomes, or fake responses.

CANONICAL TICKET:
- Ticket: ${ticket.ticketNumber} (${ticket.title})
- Category: ${ticket.category}
- Priority: ${ticket.priority}
- Order Reference: ${ticket.orderNumber}
- Description: ${ticket.description}
- Customer Desired Resolution: ${ticket.desiredResolution || "Not specified"}

MATCHED POLICY:
- Code: ${policy.code} - ${policy.title}
- Max Refund Limit: $${policy.maxRefundAmount}
- Requires Supervisor: ${policy.requiresSupervisorApproval}

AVAILABLE DEPARTMENTS:
1. Packing & Quality (dept_pkq): carton integrity, packaging drop-tests, batch quality quarantine.
2. Shipping & Logistics (dept_shl): carrier lost-in-transit, telematics, GPS delivery coordinates.
3. Customer Service (dept_csm): frontline escalations, VIP appeasement credits.
4. Inventory & Warehouse (dept_inw): cycle count audits, missing item bin verification.
5. Finance & Payments (dept_fnp): duplicate charge reconciliation, bank chargeback defense.
6. Sales & Order Management (dept_som): replacement dispatch, SKU swaps, cancelation windows.
7. Marketing & Customer Experience (dept_mcx): loyalty points restoration, CSAT gift recovery.

Return strictly a valid JSON object matching this schema:
{
  "ticketId": "${ticket.id}",
  "ticketNumber": "${ticket.ticketNumber}",
  "issueSummary": "Concise summary",
  "confirmedFacts": ["Fact 1", "Fact 2"],
  "unknownInformation": ["Unknown 1", "Unknown 2"],
  "likelyInvestigationAreas": ["Area 1", "Area 2"],
  "relevantPolicy": {
    "code": "${policy.code}",
    "title": "${policy.title}",
    "maxRefundAmount": ${policy.maxRefundAmount},
    "requiresSupervisorApproval": ${policy.requiresSupervisorApproval}
  },
  "recommendedDepartments": [
    { "departmentId": "dept_id", "departmentName": "Name", "reason": "Reason" }
  ],
  "tasks": [
    {
      "title": "Task title",
      "departmentId": "dept_id",
      "taskType": "physical_inspection" | "carrier_trace" | "warehouse_inventory_audit" | "payment_gateway_trace" | "customer_contact",
      "instructions": "Specific task instructions for employee",
      "requiredEvidence": ["Evidence 1", "Evidence 2"],
      "suggestedRole": "Role title",
      "priority": "low" | "normal" | "high" | "urgent",
      "deadlineHours": 12,
      "dependencies": []
    }
  ],
  "conditionsRequiringSupervisorReview": ["Condition 1", "Condition 2"],
  "proposedNextStep": "Dispatch initial investigation task to designated department",
  "confidenceScore": 90
}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  return JSON.parse(text) as AIInvestigationPlan;
}

/**
 * Deterministic fallback plan synthesis adhering strictly to the schema
 */
function buildSynthesizedPlan(
  ticket: TicketRecord,
  policy: typeof SEED_POLICIES[0]
): AIInvestigationPlan {
  const category = ticket.category;
  const isDamaged = category === "Damaged Item" || category === "Quality Defect";
  const isLate = category === "Late Delivery";
  const isMissing = category === "Missing Component";
  const isBilling = category === "Billing Issue";

  let primaryDeptId = "dept_pkq";
  let primaryDeptName = "Packing & Quality";
  let taskType: AIInvestigationTask["taskType"] = "physical_inspection";
  let taskTitle = "Perform carton seal integrity and drop-impact audit";
  let taskInstructions = `Inspect packaging station logs and seal integrity for Order ${ticket.orderNumber}. Verify if void fill cushioning met ISTA-3A standards.`;
  let requiredEvidence = ["High-resolution photos of damaged carton", "Station barcode scale log", "Tape seal inspection code"];
  let suggestedRole = "Outbound Inspection Supervisor";

  if (isLate) {
    primaryDeptId = "dept_shl";
    primaryDeptName = "Shipping & Logistics";
    taskType = "carrier_trace";
    taskTitle = "Trace carrier telematics and last-mile GPS scan coordinates";
    taskInstructions = `Audit carrier linehaul scans for Order ${ticket.orderNumber}. Verify if delivery photo GPS matches delivery address coordinates within 50m.`;
    requiredEvidence = ["Carrier GPS Telematics Record", "Proof of Delivery (POD) photo", "Linehaul exception log"];
    suggestedRole = "Last-Mile Delivery Route Analyst";
  } else if (isMissing) {
    primaryDeptId = "dept_inw";
    primaryDeptName = "Inventory & Warehouse";
    taskType = "warehouse_inventory_audit";
    taskTitle = "Conduct warehouse bin cycle count and picking station audit";
    taskInstructions = `Execute blind cycle count for SKU items in Order ${ticket.orderNumber}. Verify picking station weight delta records.`;
    requiredEvidence = ["Bin physical count log", "Picker scale weight verification sheet"];
    suggestedRole = "Inventory Reconciliation Supervisor";
  } else if (isBilling) {
    primaryDeptId = "dept_fnp";
    primaryDeptName = "Finance & Payments";
    taskType = "payment_gateway_trace";
    taskTitle = "Reconcile Stripe/PayPal authorization hold vs capture transactions";
    taskInstructions = `Audit gateway transaction IDs for customer ${ticket.customerEmail}. Identify duplicate authorizations or currency conversion errors.`;
    requiredEvidence = ["Payment gateway transaction ledger", "Bank interchange trace code"];
    suggestedRole = "Disputes & Payment Gateway Manager";
  }

  return {
    ticketId: ticket.id,
    ticketNumber: ticket.ticketNumber,
    issueSummary: `${ticket.category} complaint for order ${ticket.orderNumber}: "${ticket.title}"`,
    confirmedFacts: [
      `Customer reported ${ticket.category} for order ${ticket.orderNumber}`,
      `Desired resolution: ${ticket.desiredResolution || "Not specified"}`,
      `Intake registered at ${ticket.createdAt.toISOString()}`,
    ],
    unknownInformation: [
      "Physical packaging station telemetry",
      "Carrier linehaul route telematics or warehouse bin discrepancy",
      "Supplier manufacturing lot defect rate",
    ],
    likelyInvestigationAreas: [
      `${primaryDeptName} station verification`,
      "Carrier chain of custody handoff",
      "Batch quality quarantine check",
    ],
    relevantPolicy: {
      code: policy.code,
      title: policy.title,
      maxRefundAmount: policy.maxRefundAmount,
      requiresSupervisorApproval: policy.requiresSupervisorApproval,
    },
    recommendedDepartments: [
      {
        departmentId: primaryDeptId,
        departmentName: primaryDeptName,
        reason: `Primary operational division responsible for ${ticket.category} verification.`,
      },
      {
        departmentId: "dept_csm",
        departmentName: "Customer Service",
        reason: "Secondary escalation channel to coordinate customer updates and goodwill allowances.",
      },
    ],
    tasks: [
      {
        id: `task_${Date.now()}_01`,
        title: taskTitle,
        departmentId: primaryDeptId,
        taskType,
        instructions: taskInstructions,
        requiredEvidence,
        suggestedRole,
        priority: ticket.priority === "urgent" ? "urgent" : "high",
        deadlineHours: policy.slaHours || 12,
        dependencies: [],
      },
    ],
    conditionsRequiringSupervisorReview: [
      `Concession or refund claim exceeding $${policy.maxRefundAmount}`,
      "More than 3 identical batch damages logged within 48 hours",
      "Unresolved carrier dispute exceeding 72 hours",
    ],
    proposedNextStep: `Dispatch canonical task to ${primaryDeptName} via contextual employee email with Google Forms response link.`,
    confidenceScore: 92,
  };
}
