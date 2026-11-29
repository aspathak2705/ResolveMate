import { z } from "zod";
import { TicketRecord } from "@/db/repository";
import { SEED_POLICIES } from "@/db/seed-data";
import { callOpenRouterJSON, getOpenRouterConfig } from "./openrouter";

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
  tasks: z.array(aiInvestigationTaskSchema).min(1),
  conditionsRequiringSupervisorReview: z.array(z.string()),
  proposedNextStep: z.string(),
  confidenceScore: z.number().min(0).max(100),
  generationSource: z
    .enum(["openrouter_ai", "rule_based_fallback", "provider_unavailable"])
    .default("openrouter_ai"),
  aiModel: z.string().optional(),
  fallbackReason: z.string().optional(),
});

export type AIInvestigationPlan = z.infer<typeof aiInvestigationPlanSchema>;
export type AIInvestigationTask = z.infer<typeof aiInvestigationTaskSchema>;

const openRouterPlanOutputSchema = aiInvestigationPlanSchema.omit({
  generationSource: true,
  aiModel: true,
  fallbackReason: true,
});

/**
 * Generate structured investigation plan for a canonical ticket using OpenRouter.
 * Falls back transparently to degraded rule-based synthesis if provider is unavailable or errors.
 */
export async function generateInvestigationPlan(
  ticket: TicketRecord
): Promise<AIInvestigationPlan> {
  const cfg = getOpenRouterConfig();

  // Match relevant company policy based on category
  const relevantPolicy =
    SEED_POLICIES.find((p) =>
      p.category.includes(ticket.category.toLowerCase().replace(/\s+/g, "_"))
    ) ||
    SEED_POLICIES.find((p) => p.departmentId === ticket.assignedDepartmentId) ||
    SEED_POLICIES[0];

  if (!cfg.configured) {
    return {
      ...buildSynthesizedPlan(ticket, relevantPolicy),
      generationSource: "provider_unavailable",
      fallbackReason: "OpenRouter API key, base_url, or model is not configured.",
    };
  }

  const systemPrompt =
    "You are ResolveMate AI Resolution Teammate. Output strictly valid JSON matching the requested schema with no markdown commentary. Never fabricate evidence, completed outcomes, or fake responses.";

  const userPrompt = `Analyze this canonical customer complaint and generate a structured JSON investigation plan.

CANONICAL TICKET:
- Ticket ID: ${ticket.id}
- Ticket Number: ${ticket.ticketNumber}
- Title: ${ticket.title}
- Category: ${ticket.category}
- Priority: ${ticket.priority}
- Order Reference: ${ticket.orderNumber}
- Description: ${ticket.description}
- Customer Desired Resolution: ${ticket.desiredResolution || "Not specified"}

MATCHED POLICY:
- Code: ${relevantPolicy.code} - ${relevantPolicy.title}
- Max Refund Limit: $${relevantPolicy.maxRefundAmount}
- Requires Supervisor: ${relevantPolicy.requiresSupervisorApproval}

AVAILABLE DEPARTMENTS (use exact departmentId values):
1. "dept_pkq" - Packing & Quality: carton integrity, packaging drop-tests, batch quality quarantine.
2. "dept_shl" - Shipping & Logistics: carrier lost-in-transit, telematics, GPS delivery coordinates.
3. "dept_csm" - Customer Service: frontline escalations, VIP appeasement credits.
4. "dept_inw" - Inventory & Warehouse: cycle count audits, missing item bin verification.
5. "dept_fnp" - Finance & Payments: duplicate charge reconciliation, billing verification.
6. "dept_som" - Sales & Order Management: replacement dispatch, SKU swaps, cancellation windows.
7. "dept_mcx" - Marketing & Customer Experience: loyalty points restoration, CSAT recovery.

Return strictly a valid JSON object matching this exact structure:
{
  "ticketId": "${ticket.id}",
  "ticketNumber": "${ticket.ticketNumber}",
  "issueSummary": "Concise summary",
  "confirmedFacts": ["Fact 1", "Fact 2"],
  "unknownInformation": ["Unknown 1", "Unknown 2"],
  "likelyInvestigationAreas": ["Area 1", "Area 2"],
  "relevantPolicy": {
    "code": "${relevantPolicy.code}",
    "title": "${relevantPolicy.title}",
    "maxRefundAmount": ${relevantPolicy.maxRefundAmount},
    "requiresSupervisorApproval": ${relevantPolicy.requiresSupervisorApproval}
  },
  "recommendedDepartments": [
    { "departmentId": "dept_pkq", "departmentName": "Packing & Quality", "reason": "Reason" }
  ],
  "tasks": [
    {
      "title": "Task title",
      "departmentId": "dept_pkq",
      "taskType": "physical_inspection",
      "instructions": "Specific task instructions for employee",
      "requiredEvidence": ["Evidence 1", "Evidence 2"],
      "suggestedRole": "Role title",
      "priority": "high",
      "deadlineHours": 12,
      "dependencies": []
    }
  ],
  "conditionsRequiringSupervisorReview": ["Condition 1", "Condition 2"],
  "proposedNextStep": "Dispatch initial investigation task to designated department",
  "confidenceScore": 85
}
Note: taskType MUST be one of: "physical_inspection", "carrier_trace", "warehouse_inventory_audit", "payment_gateway_trace", "customer_contact". priority MUST be one of: "low", "normal", "high", "urgent".`;

  const result = await callOpenRouterJSON({
    systemPrompt,
    userPrompt,
    schema: openRouterPlanOutputSchema,
    temperature: 0.2,
    timeoutMs: 45000,
  });

  if (result.ok) {
    return {
      ...result.data,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      tasks: result.data.tasks.map((t) => ({
        ...t,
        priority: t.priority ?? "normal",
        deadlineHours: t.deadlineHours ?? 24,
        dependencies: t.dependencies ?? [],
      })),
      generationSource: "openrouter_ai",
      aiModel: result.model,
    };
  }

  console.warn(
    `OpenRouter investigation plan failed (${result.errorType}): ${result.message}. Using explicit rule-based fallback.`
  );

  return {
    ...buildSynthesizedPlan(ticket, relevantPolicy),
    generationSource: "rule_based_fallback",
    aiModel: result.model,
    fallbackReason: `${result.errorType}: ${result.message}`,
  };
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
    taskTitle = "Reconcile billing authorization hold vs capture transactions";
    taskInstructions = `Audit billing ledger and transaction IDs for customer ${ticket.customerEmail}. Identify duplicate authorizations or currency conversion errors.`;
    requiredEvidence = ["Billing ledger extract", "Transaction reconciliation reference"];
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
    generationSource: "rule_based_fallback",
  };
}
