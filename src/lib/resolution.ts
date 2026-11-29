import { repository, TicketRecord } from "@/db/repository";
import { UserRole, hasPermission } from "./permissions";
import { sendCustomerResolutionEmail } from "./email";

export interface ResolveTicketInput {
  ticketId: string;
  resolutionOutcome: string;
  actorId: string;
  actorRole: UserRole;
  notifyCustomer?: boolean;
}

export interface ResolveTicketResult {
  success: boolean;
  ticket?: TicketRecord | null;
  emailDelivery?: {
    status: "sent" | "unconfigured" | "failed";
    message?: string;
  };
  error?: string;
}

/**
 * Enforces strict resolution gates before marking a complaint as resolved.
 * Dispatches customer notification email if configured.
 */
export async function resolveTicketWithVerification(
  input: ResolveTicketInput
): Promise<ResolveTicketResult> {
  if (
    !hasPermission(input.actorRole, "COMPANY_INTEL_MANAGE") &&
    input.actorRole !== "supervisor" &&
    input.actorRole !== "administrator"
  ) {
    return {
      success: false,
      error: `Security boundary violation: role '${input.actorRole}' cannot mark tickets as resolved.`,
    };
  }

  // 1. Enforce resolution verification gates before resolving
  const ticketTasks = await repository.getTasksForTicket(input.ticketId);
  const openTasks = ticketTasks.filter((t) => t.status !== "completed");
  if (openTasks.length > 0) {
    return {
      success: false,
      error: `Resolution gate blocked: ${openTasks.length} investigation task(s) are still incomplete.`,
    };
  }

  const pendingApprovals = (await repository.getApprovalsForTicket(input.ticketId)).filter(
    (a) => a.status === "pending"
  );
  if (pendingApprovals.length > 0) {
    return {
      success: false,
      error: `Resolution gate blocked: ${pendingApprovals.length} supervisor approval(s) are still pending.`,
    };
  }

  const allActions = await repository.getActionsForTicket(input.ticketId);
  const unverifiedExecuted = allActions.filter(
    (a) => a.status === "executed" && a.verificationStatus !== "verified"
  );
  if (unverifiedExecuted.length > 0) {
    return {
      success: false,
      error: `Resolution gate blocked: ${unverifiedExecuted.length} executed action(s) have not been verified.`,
    };
  }

  const ticket = await repository.resolveTicket(
    input.ticketId,
    input.resolutionOutcome,
    input.actorId,
    input.actorRole
  );

  if (!ticket) {
    return {
      success: false,
      error: `Ticket '${input.ticketId}' not found.`,
    };
  }

  // 2. Gather verified remediations for customer notification
  const ticketActions = await repository.getActionsForTicket(ticket.id);
  const verifiedActions = ticketActions
    .filter((a) => a.status === "executed" && a.verificationStatus === "verified")
    .map((a) => {
      if (a.actionType === "full_refund" || a.actionType === "partial_refund") {
        return `Refund of ${a.currency} ${(a.amount / 100).toFixed(2)} processed. Reference: ${
          a.providerReference || "Confirmed"
        }.`;
      }
      if (a.actionType === "replacement_dispatch") {
        return `Replacement dispatched via ${
          a.executionPayload?.carrier || "FedEx"
        }. Tracking: ${a.providerReference || "Active"}.`;
      }
      if (a.actionType === "store_credit") {
        return `Store credit of ${a.currency} ${(a.amount / 100).toFixed(2)} applied.`;
      }
      return `${a.description}`;
    });

  // 3. Outbound customer communication via Resend
  let emailDelivery: ResolveTicketResult["emailDelivery"] = undefined;
  if (input.notifyCustomer !== false && ticket.customerEmail) {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
    const trackingUrl = `${baseUrl}/portal/${ticket.ticketNumber}`;
    const emailResult = await sendCustomerResolutionEmail({
      ticketNumber: ticket.ticketNumber,
      customerName: ticket.customerName,
      customerEmail: ticket.customerEmail,
      resolutionOutcome: input.resolutionOutcome,
      verifiedRemediations: verifiedActions,
      trackingUrl,
    });

    emailDelivery = {
      status: emailResult.status,
      message:
        emailResult.status === "sent"
          ? `Email sent (ID: ${emailResult.id})`
          : (emailResult as any).error || (emailResult as any).message,
    };

    // Record timeline event for email
    await repository.createTicketEvent({
      ticketId: ticket.id,
      eventType: "customer_notified",
      actorType: "system",
      actorId: "system",
      actorName: "Resolution Notifier",
      title:
        emailResult.status === "sent"
          ? "Customer Resolution Notice Dispatched"
          : "Customer Resolution Notice Skipped",
      detail:
        emailResult.status === "sent"
          ? `Official resolution email delivered to ${ticket.customerEmail}.`
          : `Outbound email unconfigured or failed: ${
              (emailResult as any).message || (emailResult as any).error
            }.`,
      isCustomerVisible: true,
      metadata: { status: emailResult.status },
    });
  }

  return {
    success: true,
    ticket,
    emailDelivery,
  };
}
