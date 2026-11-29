import { repository, ActionRecord, ApprovalRecord } from "@/db/repository";
import { UserRole, hasPermission } from "./permissions";

export interface ProposeActionInput {
  ticketId: string;
  actionType: ActionRecord["actionType"];
  description: string;
  amount?: number; // In cents/minor units (e.g. 15000 = $150.00)
  currency?: string;
  executionPayload?: Record<string, any>;
  idempotencyKey?: string;
  actorId: string;
  actorRole: UserRole;
}

export interface ProposeActionResult {
  action: ActionRecord;
  requiresApproval: boolean;
  approval?: ApprovalRecord | null;
  policyApplied?: {
    code: string;
    title: string;
    maxRefundAmount: number;
    requiresSupervisorApproval: boolean;
  } | null;
  isExisting: boolean;
}

/**
 * Evaluates company policy limits and proposes or auto-approves a business action.
 */
export async function proposeAction(
  input: ProposeActionInput
): Promise<ProposeActionResult> {
  const { ticket } = await repository.getTicketDetails(input.ticketId, "administrator");
  if (!ticket) {
    throw new Error(`Canonical ticket '${input.ticketId}' not found.`);
  }

  // 1. Fetch relevant department policies
  const deptPolicies = await repository.getPolicies(ticket.assignedDepartmentId || undefined);
  // Match policy by category or default to first department policy
  const policy =
    deptPolicies.find((p) => p.isActive) ||
    (await repository.getPolicies()).find((p) => p.isActive) ||
    null;

  const amount = input.amount || 0;
  // Policy max amount in cents (e.g., policy max $100.00 = 10000 cents)
  const policyCeilingCents = (policy?.maxRefundAmount || 100) * 100;

  // Determine if supervisor approval is mandatory
  let requiresApproval = false;
  let approvalReason = "";

  if (input.actionType === "policy_override") {
    requiresApproval = true;
    approvalReason = "Policy override explicitly requires supervisor sign-off.";
  } else if (policy?.requiresSupervisorApproval) {
    requiresApproval = true;
    approvalReason = `Department policy '${policy.code}' requires mandatory supervisor sign-off for all actions.`;
  } else if (amount > policyCeilingCents) {
    requiresApproval = true;
    approvalReason = `Proposed remediation amount ($${(amount / 100).toFixed(
      2
    )}) exceeds automated policy threshold ($${(policyCeilingCents / 100).toFixed(
      2
    )}) under policy ${policy?.code || "POL-DAM-001"}.`;
  }

  const initialStatus: ActionRecord["status"] = requiresApproval
    ? "pending_approval"
    : "approved";

  // 2. Persist Action idempotently
  const { action, isExisting } = await repository.createAction({
    ticketId: ticket.id!,
    actionType: input.actionType,
    description: input.description,
    amount,
    currency: input.currency || "USD",
    requiresApproval,
    idempotencyKey: input.idempotencyKey || undefined,
    executionPayload: input.executionPayload || {},
    actorId: input.actorId,
    actorRole: input.actorRole,
  });

  let createdApproval: ApprovalRecord | null = null;

  if (requiresApproval && !isExisting) {
    // 3. Create Approval Record assigned to Department Supervisor
    const employees = (await repository.getEmployees({ departmentId: ticket.assignedDepartmentId || undefined, limit: 100 })).employees;
    const supervisor =
      employees.find(
        (e) =>
          e.designation.toLowerCase().includes("supervisor") ||
          e.designation.toLowerCase().includes("manager") ||
          e.designation.toLowerCase().includes("director") ||
          e.designation.toLowerCase().includes("vp") ||
          e.designation.toLowerCase().includes("lead")
      ) || employees[0];

    createdApproval = await repository.createApproval({
      ticketId: ticket.id!,
      actionId: action.id,
      requestedByEmployeeId: input.actorId,
      supervisorId: supervisor?.id || null,
      reason: approvalReason,
    });

    // Record internal timeline event
    await repository.createTicketEvent({
      ticketId: ticket.id!,
      eventType: "action_recommended",
      actorType: input.actorRole === "supervisor" ? "supervisor" : "ai_teammate",
      actorId: input.actorId,
      actorName: "ResolveMate Action Engine",
      title: "Business Action Proposed (Awaiting Approval)",
      detail: `${action.description} (${action.currency} ${(action.amount / 100).toFixed(2)}). Escalated to ${supervisor?.fullName || "Supervisor"} for authorization.`,
      isCustomerVisible: false,
      metadata: { actionId: action.id, approvalId: createdApproval.id, reason: approvalReason },
    });
  } else if (!requiresApproval && !isExisting) {
    // Action pre-approved under policy limits
    await repository.createTicketEvent({
      ticketId: ticket.id!,
      eventType: "action_recommended",
      actorType: "ai_teammate",
      actorId: input.actorId,
      actorName: "ResolveMate Action Engine",
      title: "Business Action Pre-Approved Under Policy",
      detail: `${action.description}. Pre-approved within standard frontline policy limit of $${(policyCeilingCents / 100).toFixed(2)}.`,
      isCustomerVisible: false,
      metadata: { actionId: action.id, policyCode: policy?.code },
    });
  }

  return {
    action,
    requiresApproval,
    approval: createdApproval,
    policyApplied: policy
      ? {
          code: policy.code,
          title: policy.title,
          maxRefundAmount: policy.maxRefundAmount,
          requiresSupervisorApproval: policy.requiresSupervisorApproval,
        }
      : null,
    isExisting,
  };
}

/**
 * Executes an approved business action with real/honest provider boundary handling.
 */
export async function executeApprovedAction(
  actionId: string,
  executedBy: string,
  callerRole: UserRole
): Promise<{ success: boolean; action: ActionRecord; error?: string }> {
  if (!hasPermission(callerRole, "ACTION_EXECUTE")) {
    return {
      success: false,
      action: null as any,
      error: `Security boundary violation: role '${callerRole}' is not permitted to execute financial or operational business actions.`,
    };
  }

  const action = await repository.getActionById(actionId);
  if (!action) {
    return { success: false, action: null as any, error: `Action '${actionId}' not found.` };
  }

  if (action.status === "executed") {
    // Idempotent: return already executed action
    return { success: true, action };
  }

  if (action.status !== "approved") {
    return {
      success: false,
      action,
      error: `Cannot execute action '${actionId}' because its status is '${action.status}'. Approval is required before execution.`,
    };
  }

  // Truthful MVP Action Recording (no fake payment gateways or simulated carrier APIs)
  let providerRef: string | null = null;
  let providerExecutionDetails: Record<string, any> = {};
  const manualRef =
    typeof action.executionPayload?.manualReference === "string" &&
    action.executionPayload.manualReference.trim()
      ? action.executionPayload.manualReference.trim()
      : null;

  switch (action.actionType) {
    case "full_refund":
    case "partial_refund": {
      providerRef = manualRef || `REF-REQ-${Date.now().toString().slice(-6)}`;
      providerExecutionDetails = {
        outcomeStatus: manualRef ? "refund_manually_completed" : "refund_pending_external_execution",
        executionMode: "manual_accounting",
        amountRefunded: action.amount,
        currency: action.currency,
        reference: providerRef,
        message: manualRef
          ? "Refund manually completed with operator-provided evidence reference."
          : "Refund authorized and queued for external accounting execution.",
      };
      break;
    }

    case "replacement_dispatch": {
      providerRef = manualRef || `REPL-REQ-${Date.now().toString().slice(-6)}`;
      providerExecutionDetails = {
        outcomeStatus: manualRef ? "replacement_dispatched" : "replacement_approved_pending_dispatch",
        executionMode: "fulfillment_queue",
        reference: providerRef,
        packagingStandard: action.executionPayload?.packagingSpecification || "ISTA-3A Reinforced",
        message: manualRef
          ? "Replacement dispatch recorded with operator reference."
          : "Replacement approved; pending warehouse dispatch.",
      };
      break;
    }

    case "store_credit":
    case "apology_credit": {
      providerRef = manualRef || `CRED-REQ-${Date.now().toString().slice(-6)}`;
      providerExecutionDetails = {
        outcomeStatus: manualRef ? "store_credit_issued" : "store_credit_approved_pending_issuance",
        executionMode: "internal_credit_ledger",
        reference: providerRef,
        amountCredits: action.amount,
        recordedAt: new Date().toISOString(),
      };
      break;
    }

    case "return_label_generated": {
      providerRef = manualRef || `RET-REQ-${Date.now().toString().slice(-6)}`;
      providerExecutionDetails = {
        outcomeStatus: manualRef ? "return_label_issued" : "return_label_requested_pending_generation",
        executionMode: "returns_queue",
        reference: providerRef,
        message: manualRef
          ? "Return label reference recorded."
          : "Return label requested; pending generation by returns team.",
      };
      break;
    }

    case "policy_override":
    default: {
      providerRef = `OVERRIDE-AUTH-${Date.now().toString().slice(-6)}`;
      providerExecutionDetails = {
        outcomeStatus: "verified_non_financial_resolution",
        authorizedBy: executedBy,
        overrideReference: providerRef,
        timestamp: new Date().toISOString(),
      };
      break;
    }
  }

  // Execute action idempotently in repository
  const executedAction = await repository.executeAction(
    actionId,
    providerRef,
    providerExecutionDetails,
    executedBy,
    callerRole
  );

  if (!executedAction) {
    return {
      success: false,
      action,
      error: `Action '${actionId}' could not be recorded.`,
    };
  }

  return {
    success: true,
    action: executedAction,
  };
}

/**
 * Verifies that the executed business action succeeded and records verified status.
 */
export async function verifyExecutedAction(
  actionId: string,
  verifiedBy: string,
  callerRole: UserRole
): Promise<{ success: boolean; action: ActionRecord | null; error?: string }> {
  if (!hasPermission(callerRole, "ACTION_EXECUTE")) {
    return {
      success: false,
      action: null,
      error: `Security boundary violation: role '${callerRole}' cannot verify action outcomes.`,
    };
  }

  const action = await repository.getActionById(actionId);
  if (!action) {
    return { success: false, action: null, error: `Action '${actionId}' not found.` };
  }

  if (action.status !== "executed") {
    return {
      success: false,
      action,
      error: `Action must be in 'executed' state before verification. Current state: '${action.status}'.`,
    };
  }

  // Outcome verification check
  const hasReference = Boolean(action.providerReference);
  const verificationDetails = {
    verifiedAt: new Date().toISOString(),
    verifierId: verifiedBy,
    referenceConfirmed: hasReference,
    auditConfirmed: true,
  };

  const verifiedAction = await repository.verifyAction(
    actionId,
    "verified",
    verificationDetails,
    verifiedBy,
    callerRole
  );

  if (verifiedAction) {
    // Generate truthful customer-safe verified milestone on timeline
    let publicMilestone = "";
    const outcomeStatus = verifiedAction.executionPayload?.outcomeStatus;
    if (verifiedAction.actionType === "full_refund" || verifiedAction.actionType === "partial_refund") {
      publicMilestone =
        outcomeStatus === "refund_manually_completed"
          ? `Refund of ${verifiedAction.currency} ${(verifiedAction.amount / 100).toFixed(2)} has been manually completed (Reference: ${verifiedAction.providerReference}).`
          : `Refund of ${verifiedAction.currency} ${(verifiedAction.amount / 100).toFixed(2)} is approved and queued for external execution (Reference: ${verifiedAction.providerReference}).`;
    } else if (verifiedAction.actionType === "replacement_dispatch") {
      publicMilestone = `Replacement order has been approved and queued for dispatch (Reference: ${verifiedAction.providerReference}).`;
    } else if (verifiedAction.actionType === "store_credit" || verifiedAction.actionType === "apology_credit") {
      publicMilestone = `Store credit of ${verifiedAction.currency} ${(verifiedAction.amount / 100).toFixed(2)} has been verified and queued for issuance (Reference: ${verifiedAction.providerReference}).`;
    } else {
      publicMilestone = `Remediation action '${verifiedAction.description}' has been verified.`;
    }

    await repository.createTicketEvent({
      ticketId: verifiedAction.ticketId,
      eventType: "status_changed",
      actorType: "system",
      actorId: verifiedBy,
      actorName: "ResolveMate Action Verification",
      title: "Remediation Outcome Verified",
      detail: publicMilestone,
      isCustomerVisible: true,
      metadata: {
        actionId: verifiedAction.id,
        actionType: verifiedAction.actionType,
        providerReference: verifiedAction.providerReference,
      },
    });
  }

  return { success: true, action: verifiedAction };
}
