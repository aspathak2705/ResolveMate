import { repository, TaskRecord, TicketRecord, InvestigationResponseRecord } from "@/db/repository";
import { SEED_POLICIES } from "@/db/seed-data";
import { assignInvestigationTask } from "./routing";

export interface ReassessmentResult {
  action: "supervisor_escalation" | "secondary_task_routing" | "clarification_requested" | "action_ready";
  reason: string;
  nextStep: string;
  escalatedToSupervisor: boolean;
  supervisorId?: string;
  secondaryTaskId?: string;
}

export async function reassessInvestigationAfterResponse(
  ticket: TicketRecord,
  task: TaskRecord,
  response: InvestigationResponseRecord
): Promise<ReassessmentResult> {
  const policy =
    SEED_POLICIES.find((p) => p.departmentId === ticket.assignedDepartmentId) ||
    SEED_POLICIES[0];

  // 1. Check if supervisor escalation is required
  const isHighValue = policy.requiresSupervisorApproval;
  const isSupplierOrSystemDispute =
    response.faultAttribution === "supplier" || response.faultAttribution === "carrier";
  const indicatesSupervisor =
    response.findingSummary.toLowerCase().includes("supervisor") ||
    response.findingSummary.toLowerCase().includes("escalat") ||
    (response.recommendedAction && response.recommendedAction.toLowerCase().includes("exception"));

  if (isHighValue || indicatesSupervisor) {
    const supervisorId = "emp_pkq_001"; // Executive department supervisor
    const reason = `Supervisor sign-off required: ${response.findingSummary} (Policy threshold: $${policy.maxRefundAmount})`;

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
      nextStep: "Supervisor review pending in Phase 4 governance queue.",
      escalatedToSupervisor: true,
      supervisorId,
    };
  }

  // 2. Check if another department needs to be routed (e.g. carrier logistics follow-up)
  if (response.requiresFollowup || response.nextDepartmentId) {
    const nextDeptId = response.nextDepartmentId || "dept_shl";

    const secondaryTask = await assignInvestigationTask(ticket.id, {
      title: `Secondary Cross-Department Verification (${nextDeptId.toUpperCase()})`,
      departmentId: nextDeptId,
      taskType: "carrier_trace",
      instructions: `Follow-up required per findings from task ${task.id}: ${response.findingSummary}`,
      requiredEvidence: ["Carrier indemnification record", "Linehaul damage report"],
      suggestedRole: "Carrier Performance Lead",
      priority: "high",
      deadlineHours: 18,
      dependencies: [task.id],
    });

    await repository.updateTicketInvestigation(
      ticket.id,
      ticket.investigationPlan,
      "in_investigation"
    );

    return {
      action: "secondary_task_routing",
      reason: `Findings identified dependency in ${nextDeptId.toUpperCase()}. Dispatched secondary task.`,
      nextStep: `Awaiting response from ${nextDeptId.toUpperCase()} specialist.`,
      escalatedToSupervisor: false,
      secondaryTaskId: secondaryTask.taskId,
    };
  }

  // 3. Complete and ready for permitted business action (Phase 4 handoff)
  await repository.updateTicketInvestigation(
    ticket.id,
    ticket.investigationPlan,
    "ready_for_action"
  );

  return {
    action: "action_ready",
    reason: `Investigation complete. Root cause verified as '${response.faultAttribution}'. Recommended action: ${response.recommendedAction || "Issue replacement / credit"}.`,
    nextStep: "Handoff to Phase 4 for permitted business action execution.",
    escalatedToSupervisor: false,
  };
}
