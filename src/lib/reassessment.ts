import { z } from "zod";
import { repository, TaskRecord, TicketRecord, InvestigationResponseRecord } from "@/db/repository";
import { SEED_POLICIES } from "@/db/seed-data";
import { assignInvestigationTask } from "./routing";
import { callOpenRouterJSON, getOpenRouterConfig } from "./openrouter";
import { sendEmployeeTaskNotification } from "./employee-email";

export interface ReassessmentResult {
  action: "supervisor_escalation" | "secondary_task_routing" | "clarification_requested" | "action_ready";
  reason: string;
  nextStep: string;
  escalatedToSupervisor: boolean;
  supervisorId?: string;
  secondaryTaskId?: string;
  reassessmentSource: "openrouter_ai" | "rule_based_fallback" | "provider_unavailable";
  aiModel?: string;
  fallbackReason?: string;
}

const aiReassessmentSchema = z.object({
  action: z.enum(["supervisor_escalation", "secondary_task_routing", "clarification_requested", "action_ready"]),
  reason: z.string().min(5),
  nextStep: z.string().min(5),
  requiresSecondaryTask: z.boolean().optional(),
  nextDepartmentId: z.string().optional(),
  secondaryTaskTitle: z.string().optional(),
  secondaryTaskInstructions: z.string().optional(),
});

export async function reassessInvestigationAfterResponse(
  ticket: TicketRecord,
  task: TaskRecord,
  response: InvestigationResponseRecord
): Promise<ReassessmentResult> {
  const policy =
    SEED_POLICIES.find((p) => p.departmentId === ticket.assignedDepartmentId) ||
    SEED_POLICIES[0];

  const cfg = getOpenRouterConfig();
  let reassessmentSource: ReassessmentResult["reassessmentSource"] = "provider_unavailable";
  let aiModel: string | undefined;
  let fallbackReason: string | undefined;
  let aiDecision: z.infer<typeof aiReassessmentSchema> | null = null;

  if (cfg.configured) {
    const systemPrompt =
      "You are ResolveMate AI Resolution Teammate. Reassess an employee's investigation findings against company policy and decide the next workflow step. Output strictly valid JSON.";

    const userPrompt = `Reassess this ticket after receiving an employee's structured investigation response.

TICKET:
- Number: ${ticket.ticketNumber}
- Title: ${ticket.title}
- Category: ${ticket.category}
- Priority: ${ticket.priority}
- Desired Resolution: ${ticket.desiredResolution || "Not specified"}

COMPLETED TASK:
- Task ID: ${task.id}
- Title: ${task.title}
- Department: ${task.departmentId}

EMPLOYEE FINDINGS:
- Summary: ${response.findingSummary}
- Root Cause Category: ${response.rootCauseCategory}
- Fault Attribution: ${response.faultAttribution}
- Recommended Action: ${response.recommendedAction || "None specified"}
- Requires Follow-up: ${response.requiresFollowup}
- Suggested Next Department: ${response.nextDepartmentId || "None"}

COMPANY POLICY:
- Code: ${policy.code} (${policy.title})
- Max Auto-Refund Limit: $${policy.maxRefundAmount}
- Requires Supervisor Approval: ${policy.requiresSupervisorApproval}

Return strictly valid JSON:
{
  "action": "supervisor_escalation" | "secondary_task_routing" | "clarification_requested" | "action_ready",
  "reason": "Clear evidence-based reasoning",
  "nextStep": "Concise next step",
  "requiresSecondaryTask": false,
  "nextDepartmentId": "dept_shl",
  "secondaryTaskTitle": "Optional title if secondary_task_routing",
  "secondaryTaskInstructions": "Optional instructions if secondary_task_routing"
}`;

    const aiRes = await callOpenRouterJSON({
      systemPrompt,
      userPrompt,
      schema: aiReassessmentSchema,
      temperature: 0.2,
      timeoutMs: 45000,
    });

    if (aiRes.ok) {
      aiDecision = aiRes.data;
      reassessmentSource = "openrouter_ai";
      aiModel = aiRes.model;
    } else {
      reassessmentSource = "rule_based_fallback";
      aiModel = aiRes.model;
      fallbackReason = `${aiRes.errorType}: ${aiRes.message}`;
      console.warn(`OpenRouter reassessment failed (${aiRes.errorType}): ${aiRes.message}`);
    }
  } else {
    fallbackReason = "OpenRouter is not configured.";
  }

  // Deterministic server-side policy guardrails (cannot be bypassed by AI output)
  const isHighValue = policy.requiresSupervisorApproval;
  const indicatesSupervisor =
    response.findingSummary.toLowerCase().includes("supervisor") ||
    response.findingSummary.toLowerCase().includes("escalat") ||
    Boolean(response.recommendedAction && response.recommendedAction.toLowerCase().includes("exception")) ||
    aiDecision?.action === "supervisor_escalation";

  if (isHighValue || indicatesSupervisor) {
    const supervisorId = "emp_pkq_001";
    const reason =
      aiDecision?.reason ||
      `Supervisor sign-off required: ${response.findingSummary} (Policy threshold: $${policy.maxRefundAmount})`;

    await repository.updateTicketInvestigation(
      ticket.id,
      ticket.investigationPlan,
      "escalated_to_supervisor",
      reason,
      supervisorId
    );

    return {
      action: "supervisor_escalation",
      reason,
      nextStep: aiDecision?.nextStep || "Supervisor review pending in governance queue.",
      escalatedToSupervisor: true,
      supervisorId,
      reassessmentSource,
      aiModel,
      fallbackReason,
    };
  }

  // Check if another department needs to be routed
  const needsSecondary =
    response.requiresFollowup ||
    Boolean(response.nextDepartmentId) ||
    aiDecision?.action === "secondary_task_routing" ||
    aiDecision?.requiresSecondaryTask;

  if (needsSecondary) {
    const existingTasks = await repository.getTasksForTicket(ticket.id);
    if (existingTasks.length >= 4) {
      const supervisorId = "emp_pkq_001";
      const reason = `Bounded investigation limit reached (${existingTasks.length} tasks). Escalated to supervisor for final determination.`;
      await repository.updateTicketInvestigation(
        ticket.id,
        ticket.investigationPlan,
        "escalated_to_supervisor",
        reason,
        supervisorId
      );
      return {
        action: "supervisor_escalation",
        reason,
        nextStep: "Supervisor review pending after reaching max follow-up task limit.",
        escalatedToSupervisor: true,
        supervisorId,
        reassessmentSource,
        aiModel,
        fallbackReason,
      };
    }

    const nextDeptId = response.nextDepartmentId || aiDecision?.nextDepartmentId || "dept_shl";

    const secondaryTask = await assignInvestigationTask(ticket.id, {
      title: aiDecision?.secondaryTaskTitle || `Secondary Cross-Department Verification (${nextDeptId.toUpperCase()})`,
      departmentId: nextDeptId,
      taskType: "carrier_trace",
      instructions:
        aiDecision?.secondaryTaskInstructions ||
        `Follow-up required per findings from task ${task.id}: ${response.findingSummary}`,
      requiredEvidence: ["Department verification record", "Supporting evidence attachment"],
      suggestedRole: "Department Specialist",
      priority: "high",
      deadlineHours: 18,
      dependencies: [task.id],
    });

    if (secondaryTask.success && secondaryTask.taskId && secondaryTask.assignedEmployee) {
      const createdTask = await repository.getTaskById(secondaryTask.taskId);
      if (createdTask) {
        await sendEmployeeTaskNotification(ticket, createdTask, secondaryTask.assignedEmployee);
      }
    }

    await repository.updateTicketInvestigation(
      ticket.id,
      ticket.investigationPlan,
      "in_investigation"
    );

    return {
      action: "secondary_task_routing",
      reason:
        aiDecision?.reason ||
        `Findings identified dependency in ${nextDeptId.toUpperCase()}. Dispatched secondary task.`,
      nextStep: aiDecision?.nextStep || `Awaiting response from ${nextDeptId.toUpperCase()} specialist.`,
      escalatedToSupervisor: false,
      secondaryTaskId: secondaryTask.taskId,
      reassessmentSource,
      aiModel,
      fallbackReason,
    };
  }

  if (aiDecision?.action === "clarification_requested") {
    await repository.updateTicketInvestigation(
      ticket.id,
      ticket.investigationPlan,
      "clarification_needed",
      aiDecision.reason
    );

    return {
      action: "clarification_requested",
      reason: aiDecision.reason,
      nextStep: aiDecision.nextStep,
      escalatedToSupervisor: false,
      reassessmentSource,
      aiModel,
      fallbackReason,
    };
  }

  // Complete and ready for permitted business action
  await repository.updateTicketInvestigation(
    ticket.id,
    ticket.investigationPlan,
    "ready_for_action"
  );

  return {
    action: "action_ready",
    reason:
      aiDecision?.reason ||
      `Investigation complete. Root cause verified as '${response.faultAttribution}'. Recommended action: ${response.recommendedAction || "Issue replacement / credit"}.`,
    nextStep: aiDecision?.nextStep || "Ready for permitted business action proposal.",
    escalatedToSupervisor: false,
    reassessmentSource,
    aiModel,
    fallbackReason,
  };
}
