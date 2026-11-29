import { Resend } from "resend";
import { repository, TaskRecord, TicketRecord } from "@/db/repository";
import { SeedEmployee } from "@/db/seed-data";

export interface EmployeeEmailResult {
  status: "sent" | "failed" | "unconfigured";
  emailId?: string;
  error?: string;
  recipientEmail: string;
}

export async function sendEmployeeTaskNotification(
  ticket: TicketRecord,
  task: TaskRecord,
  employee: SeedEmployee
): Promise<EmployeeEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const formUrl = process.env.GOOGLE_EMPLOYEE_INVESTIGATION_FORM_URL?.trim();

  if (!formUrl) {
    console.warn(`⚠️ GOOGLE_EMPLOYEE_INVESTIGATION_FORM_URL is not configured.`);
  }

  // Construct link with ticket & task identifiers
  const separator = formUrl && formUrl.includes("?") ? "&" : "?";
  const directFormLink = formUrl
    ? `${formUrl}${separator}usp=pp_url&entry.ticket_id=${encodeURIComponent(
        ticket.ticketNumber
      )}&entry.task_id=${encodeURIComponent(task.id)}`
    : "#";

  if (!apiKey) {
    console.warn(`⚠️ RESEND_API_KEY is not configured. Task email to ${employee.workEmail} skipped.`);
    await repository.updateTaskStatus(task.id, task.status, "unconfigured", null);
    return {
      status: "unconfigured",
      recipientEmail: employee.workEmail,
      error: "RESEND_API_KEY not configured in environment.",
    };
  }

  const resend = new Resend(apiKey);
  const fromEmail = process.env.EMAIL_FROM || "ResolveMate Operations <support@updates.resolvemate.com>";
  const replyTo = process.env.EMAIL_REPLY_TO || "operations@resolvemate.internal";

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Action Required: Investigation Task Assigned</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F5EEDD; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0B2535;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="640" cellpadding="0" cellspacing="0" style="background-color: #FFFFFF; border-radius: 12px; border: 1px solid rgba(22, 88, 123, 0.2); overflow: hidden; box-shadow: 0 4px 14px rgba(11, 37, 53, 0.08);">
          <!-- Top Header -->
          <tr>
            <td style="background-color: #16587B; padding: 24px 32px;">
              <span style="background-color: #84B3CE; color: #0B2535; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase;">
                Internal Task Assignment • SLA ${task.deadlineSlaHours}h
              </span>
              <h1 style="margin: 10px 0 0; color: #F5EEDD; font-size: 22px; text-transform: uppercase; letter-spacing: 0.5px;">
                Investigation Task: ${task.title}
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 32px;">
              <p style="font-size: 15px; margin: 0 0 16px;">
                Hello <strong>${employee.fullName}</strong> (${employee.designation}),
              </p>
              <p style="font-size: 14px; line-height: 1.6; margin: 0 0 20px; color: #334155;">
                ResolveMate has assigned you an operational investigation task for canonical complaint <strong>${ticket.ticketNumber}</strong>. Please review the details below and record your verified findings via the Employee Investigation Form.
              </p>

              <!-- Task Spec Box -->
              <table width="100%" cellpadding="10" cellspacing="0" style="background-color: #FAF6EE; border-radius: 8px; border: 1px solid #E2D7BE; margin-bottom: 24px; font-size: 13px;">
                <tr>
                  <td width="30%" style="color: #64748B; font-weight: 600;">Task ID:</td>
                  <td style="color: #16587B; font-family: monospace; font-weight: 700;">${task.id}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Ticket Reference:</td>
                  <td style="font-family: monospace; font-weight: 700;">${ticket.ticketNumber} (Order #${ticket.orderNumber})</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Issue Category:</td>
                  <td><strong>${ticket.category}</strong> (${ticket.priority.toUpperCase()} Priority)</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Customer Subject:</td>
                  <td>${ticket.title}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Turnaround SLA:</td>
                  <td style="color: #DC2626; font-weight: 700;">${task.deadlineSlaHours} Hours (Due: ${task.dueAt.toLocaleString()})</td>
                </tr>
              </table>

              <!-- Required Instructions -->
              <h3 style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: #16587B; margin: 0 0 8px;">
                Specific Investigation Instructions
              </h3>
              <p style="font-size: 13px; line-height: 1.6; background-color: #F8FAFC; border-left: 4px solid #16587B; padding: 12px; margin: 0 0 24px; color: #1E293B;">
                ${task.instructions}
              </p>

              <!-- CTA Button to Real Google Form -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <a href="${directFormLink}" target="_blank" style="display: inline-block; background-color: #16587B; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                      Open Employee Investigation Form →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 12px; color: #64748B; line-height: 1.5; margin: 0;">
                Direct Form URL: <br/>
                <a href="${formUrl}" style="color: #16587B; word-break: break-all;">${formUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #FAF6EE; padding: 16px 32px; border-top: 1px solid #E2D7BE; text-align: center; font-size: 11px; color: #64748B;">
              ResolveMate Operational Routing • Do not forward outside company internal domain.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: employee.workEmail,
      replyTo,
      subject: `[ACTION REQUIRED] Investigation Task for Ticket ${ticket.ticketNumber} [${task.id}]`,
      html: emailHtml,
    });

    if (error) {
      console.error("Resend employee task email error:", error);
      await repository.updateTaskStatus(task.id, task.status, "failed", null);
      return {
        status: "failed",
        recipientEmail: employee.workEmail,
        error: error.message,
      };
    }

    await repository.updateTaskStatus(task.id, task.status, "sent", data?.id);
    return {
      status: "sent",
      emailId: data?.id,
      recipientEmail: employee.workEmail,
    };
  } catch (err: any) {
    console.error("Resend employee task exception:", err);
    await repository.updateTaskStatus(task.id, task.status, "failed", null);
    return {
      status: "failed",
      recipientEmail: employee.workEmail,
      error: err.message,
    };
  }
}
