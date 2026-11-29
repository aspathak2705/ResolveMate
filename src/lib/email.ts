import { Resend } from "resend";

export interface TicketEmailPayload {
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  category: string;
  title: string;
  description: string;
  desiredResolution?: string | null;
  trackingUrl: string;
}

export type EmailDeliveryResult =
  | { status: "sent"; id: string; provider: "resend" }
  | { status: "unconfigured"; message: string }
  | { status: "failed"; error: string };

export async function sendTicketConfirmationEmail(
  payload: TicketEmailPayload
): Promise<EmailDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    console.warn("⚠️ RESEND_API_KEY is not set. Email delivery skipped in unconfigured state.");
    return {
      status: "unconfigured",
      message: "RESEND_API_KEY is not configured in server environment. Outbound email skipped.",
    };
  }

  const resend = new Resend(apiKey);
  const fromEmail = process.env.EMAIL_FROM || "ResolveMate Support <onboarding@resend.dev>";
  const replyTo = process.env.EMAIL_REPLY_TO || "support@resolvemate.internal";

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>ResolveMate Ticket Confirmation</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F5EEDD; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0B2535;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #FFFFFF; border-radius: 12px; border: 1px solid rgba(22, 88, 123, 0.15); overflow: hidden; box-shadow: 0 4px 12px rgba(11, 37, 53, 0.08);">
          <!-- Header Banner -->
          <tr>
            <td style="background-color: #16587B; padding: 24px 32px; text-align: left;">
              <h1 style="margin: 0; color: #F5EEDD; font-size: 24px; text-transform: uppercase; letter-spacing: 0.5px;">
                Resolve<span style="color: #84B3CE;">Mate</span>
              </h1>
              <p style="margin: 4px 0 0; color: #E4F0F6; font-size: 13px;">
                AI Resolution Teammate • Canonical Ticket Confirmation
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px;">
              <p style="font-size: 16px; margin: 0 0 16px; font-weight: 600;">
                Hello ${payload.customerName},
              </p>
              <p style="font-size: 14px; line-height: 1.6; margin: 0 0 24px; color: #334155;">
                We have received your complaint and created canonical ticket <strong style="color: #16587B;">${payload.ticketNumber}</strong>. Our autonomous resolution engine and departmental specialists have initiated the investigation.
              </p>

              <!-- Ticket Info Box -->
              <table width="100%" cellpadding="12" cellspacing="0" style="background-color: #FAF6EE; border-radius: 8px; border: 1px solid #E2D7BE; margin-bottom: 24px; font-size: 13px;">
                <tr>
                  <td width="30%" style="color: #64748B; font-weight: 600;">Ticket ID:</td>
                  <td style="color: #16587B; font-weight: 700; font-family: monospace;">${payload.ticketNumber}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Category:</td>
                  <td style="color: #0B2535; font-weight: 600;">${payload.category}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Summary:</td>
                  <td style="color: #0B2535;">${payload.title}</td>
                </tr>
                ${payload.desiredResolution ? `
                <tr>
                  <td style="color: #64748B; font-weight: 600;">Desired Resolution:</td>
                  <td style="color: #0B2535;">${payload.desiredResolution}</td>
                </tr>
                ` : ""}
              </table>

              <!-- What Happens Next -->
              <h3 style="font-size: 15px; text-transform: uppercase; letter-spacing: 0.5px; color: #16587B; margin: 0 0 12px;">
                What Happens Next
              </h3>
              <ol style="margin: 0 0 24px; padding-left: 20px; font-size: 13px; line-height: 1.6; color: #334155;">
                <li><strong>AI Investigation & Routing:</strong> Your complaint details are cross-referenced with order telematics and dispatched to designated employee specialists.</li>
                <li><strong>Evidence Collection:</strong> Verification findings (carrier telematics, packaging photos, or warehouse scans) are recorded.</li>
                <li><strong>Resolution Execution:</strong> Policy-compliant remediations (replacement, refund, or return label) are executed upon supervisor verification.</li>
              </ol>

              <!-- Action Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <a href="${payload.trackingUrl}" style="display: inline-block; background-color: #16587B; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                      Track Ticket Live →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 12px; color: #64748B; line-height: 1.5; margin: 0;">
                You can view real-time status updates at any time by visiting your customer portal link: <br/>
                <a href="${payload.trackingUrl}" style="color: #16587B; word-break: break-all;">${payload.trackingUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #FAF6EE; padding: 16px 32px; border-top: 1px solid #E2D7BE; text-align: center; font-size: 11px; color: #64748B;">
              © ${new Date().getFullYear()} ResolveMate Platform • Autonomous Resolution with Enterprise Governance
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
      to: payload.customerEmail,
      replyTo,
      subject: `[${payload.ticketNumber}] Complaint Intake Confirmation: ${payload.title}`,
      html: emailHtml,
    });

    if (error) {
      console.error("Resend API returned error:", error);
      return {
        status: "failed",
        error: error.message || "Failed to deliver confirmation email via Resend",
      };
    }

    return {
      status: "sent",
      id: data?.id || "resend_sent",
      provider: "resend",
    };
  } catch (err: any) {
    console.error("Resend delivery exception:", err);
    return {
      status: "failed",
      error: err.message || "Network exception delivering email via Resend",
    };
  }
}
