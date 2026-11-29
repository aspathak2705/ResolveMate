import { repository, ApprovalRecord, ActionRecord, TaskRecord, TicketRecord } from "@/db/repository";
import { UserRole, hasPermission } from "./permissions";

export interface SupervisorDecisionResult {
  success: boolean;
  approval?: ApprovalRecord | null;
  action?: ActionRecord | null;
  error?: string;
}

/**
 * Supervisor authorizes an action proposal.
 */
export async function approveActionBySupervisor(
  approvalId: string,
  supervisorId: string,
  callerRole: UserRole,
  notes?: string
): Promise<SupervisorDecisionResult> {
  if (!hasPermission(callerRole, "ACTION_APPROVE")) {
    return {
      success: false,
      error: `Security boundary violation: role '${callerRole}' cannot approve business actions. Supervisor or administrator role required.`,
    };
  }

  const existingApproval = await repository.getApprovalById(approvalId);
  if (!existingApproval) {
    return { success: false, error: `Approval record '${approvalId}' not found.` };
  }

  if (existingApproval.status !== "pending") {
    return {
      success: false,
      error: `Approval record has already been decided with status '${existingApproval.status}'.`,
    };
  }

  const approval = await repository.decideApproval(
    approvalId,
    "approved",
    supervisorId,
    callerRole,
    notes
  );
  const action = approval ? await repository.getActionById(approval.actionId) : undefined;
  return { success: Boolean(approval), approval: approval || undefined, action: action || undefined };
}

/**
 * Supervisor rejects an action proposal with mandatory reason.
 */
export async function rejectActionBySupervisor(
  approvalId: string,
  supervisorId: string,
  callerRole: UserRole,
  reason: string
): Promise<SupervisorDecisionResult> {
  if (!hasPermission(callerRole, "ACTION_APPROVE")) {
    return {
      success: false,
      error: `Security boundary violation: role '${callerRole}' cannot reject actions.`,
    };
  }

  if (!reason || reason.trim().length < 5) {
    return {
      success: false,
      error: "A clear rejection reason (minimum 5 characters) must be documented.",
    };
  }

  const existingApproval = await repository.getApprovalById(approvalId);
  if (!existingApproval) {
    return { success: false, error: `Approval record '${approvalId}' not found.` };
  }

  const approval = await repository.decideApproval(
    approvalId,
    "rejected",
    supervisorId,
    callerRole,
    reason
  );
  const action = approval ? await repository.getActionById(approval.actionId) : undefined;
  return { success: Boolean(approval), approval: approval || undefined, action: action || undefined };
}

/**
 * Supervisor requests additional departmental investigation before making a decision.
 */
export async function requestInvestigationFollowup(
  ticketId: string,
  supervisorId: string,
  callerRole: UserRole,
  instructions: string,
  targetDeptId: string
): Promise<{ success: boolean; task?: TaskRecord; error?: string }> {
  if (!hasPermission(callerRole, "TASK_ASSIGN")) {
    return {
      success: false,
      error: `Security boundary violation: role '${callerRole}' cannot dispatch follow-up investigation tasks.`,
    };
  }

  const { ticket } = await repository.getTicketDetails(ticketId, "administrator");
  if (!ticket) {
    return { success: false, error: `Ticket '${ticketId}' not found.` };
  }

  // Find specialist in target department
  const employees = (await repository.getEmployees({ departmentId: targetDeptId, limit: 100 })).employees;
  const specialist = employees.find((e) => e.availabilityStatus === "available") || employees[0];

  const taskId = `task_followup_${Date.now()}`;
  const newTask = await repository.createTask({
    id: taskId,
    ticketId: ticket.id!,
    departmentId: targetDeptId,
    assignedEmployeeId: specialist?.id || "emp_pkq_001",
    title: `Follow-up Investigation: ${instructions.slice(0, 60)}...`,
    instructions,
    taskType: "physical_inspection",
    status: "pending",
    priority: "urgent",
    dependencies: [],
    deadlineSlaHours: 12,
    dueAt: new Date(Date.now() + 12 * 3600000),
  });

  // Log ticket event
  await repository.createTicketEvent({
    ticketId: ticket.id!,
    eventType: "task_dispatched",
    actorType: "supervisor",
    actorId: supervisorId,
    actorName: "Supervisor Review",
    title: "Secondary Investigation Dispatched",
    detail: `Supervisor requested additional investigation: ${instructions}`,
    isCustomerVisible: false,
    metadata: { taskId, targetDeptId, assignedEmployeeId: specialist?.id },
  });

  return { success: true, task: newTask };
}

/**
 * Reassigns an existing task to another employee in directory.
 */
export async function reassignInvestigationTask(
  taskId: string,
  newEmployeeId: string,
  supervisorId: string,
  callerRole: UserRole,
  reason?: string
): Promise<{ success: boolean; task?: TaskRecord | null; error?: string }> {
  if (!hasPermission(callerRole, "TASK_ASSIGN")) {
    return {
      success: false,
      error: `Security boundary violation: role '${callerRole}' cannot reassign tasks.`,
    };
  }

  const task = await repository.getTaskById(taskId);
  if (!task) {
    return { success: false, error: `Task '${taskId}' not found.` };
  }

  const newEmployee = await repository.getEmployeeById(newEmployeeId);
  if (!newEmployee) {
    return { success: false, error: `Employee '${newEmployeeId}' not found in directory.` };
  }

  const previousEmpId = task.assignedEmployeeId;
  task.assignedEmployeeId = newEmployeeId;

  await repository.createTicketEvent({
    ticketId: task.ticketId,
    eventType: "task_dispatched",
    actorType: "supervisor",
    actorId: supervisorId,
    actorName: "Supervisor Task Reassignment",
    title: "Task Reassigned to New Specialist",
    detail: `Task '${task.title}' reassigned from ${previousEmpId} to ${newEmployee.fullName} (${newEmployee.employeeId}). ${
      reason ? `Reason: ${reason}` : ""
    }`,
    isCustomerVisible: false,
    metadata: { taskId, previousEmpId, newEmployeeId, reason },
  });

  return { success: true, task };
}

/**
 * Supervisor pauses resolution pipeline while awaiting external input or fraud review.
 */
export async function pauseResolution(
  ticketId: string,
  supervisorId: string,
  callerRole: UserRole,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  if (!hasPermission(callerRole, "COMPANY_INTEL_MANAGE")) {
    return { success: false, error: `Role '${callerRole}' cannot pause resolutions.` };
  }

  const { ticket } = await repository.getTicketDetails(ticketId, "administrator");
  if (!ticket) return { success: false, error: "Ticket not found" };

  await repository.updateTicketInvestigation(
    ticket.id!,
    (ticket as TicketRecord).investigationPlan ?? null,
    "escalated_to_supervisor",
    `Resolution paused by supervisor: ${reason}`,
    supervisorId
  );

  await repository.createTicketEvent({
    ticketId: ticket.id!,
    eventType: "status_changed",
    actorType: "supervisor",
    actorId: supervisorId,
    actorName: "Supervisor Control",
    title: "Resolution Paused for Supervisor Oversight",
    detail: `Investigation paused: ${reason}`,
    isCustomerVisible: false,
    metadata: { reason, supervisorId },
  });

  return { success: true };
}

/**
 * Retrieves unified supervisor control deck data.
 */
export async function getSupervisorControlDeck(callerRole: UserRole) {
  if (!hasPermission(callerRole, "ACTION_APPROVE")) {
    throw new Error(`Forbidden: role '${callerRole}' cannot access supervisor control deck.`);
  }

  const pendingApprovals = await repository.getPendingApprovals();
  const allActions = await repository.getAllActions();
  const allTasks = await repository.getAllTasks();
  const allTickets = await repository.getTickets("supervisor");
  const auditLogs = await repository.getAuditHistory();

  return {
    pendingApprovals,
    activeActions: allActions.filter((a) => a.status !== "executed" && a.status !== "cancelled"),
    executedActions: allActions.filter((a) => a.status === "executed"),
    openTasks: allTasks.filter((t) => t.status !== "completed"),
    ticketsAwaitingDecision: allTickets.filter(
      (t) => t.status === "action_pending" || t.investigationStatus === "escalated_to_supervisor"
    ),
    recentAuditLogs: auditLogs.slice(-20).reverse(),
  };
}
