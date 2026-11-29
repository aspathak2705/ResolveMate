import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";
import { sendTicketConfirmationEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const createTicketSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  customerEmail: z.string().email("Valid customer email is required"),
  orderNumber: z.string().min(3, "Order number is required"),
  category: z.string().min(2, "Category is required"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  title: z.string().min(5, "Complaint subject is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  desiredResolution: z.string().optional(),
  idempotencyKey: z.string().optional(),
  intakeChannel: z.enum(["voice", "written"]).default("written"),
});

export async function POST(req: NextRequest) {
  try {
    const rateLimited = checkRateLimit(req, "tickets_create", 12, 10 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const session = await getSession();
    const body = await req.json();

    // Check optional idempotency key in headers or body
    const headerIdempotencyKey = req.headers.get("x-idempotency-key");
    const idempotencyKey = headerIdempotencyKey || body.idempotencyKey;

    const parsed = createTicketSchema.safeParse({ ...body, idempotencyKey });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // 1. Create canonical ticket via authoritative repository
    const { ticket, isExisting } = await repository.createTicket({
      customerId: session?.id,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      orderNumber: input.orderNumber,
      category: input.category,
      priority: input.priority,
      title: input.title,
      description: input.description,
      desiredResolution: input.desiredResolution,
      idempotencyKey: input.idempotencyKey,
      intakeChannel: input.intakeChannel,
    });

    const appBaseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
    const trackingUrl = `${appBaseUrl}/portal/${ticket.ticketNumber}`;

    // 2. If newly created, attempt outbound confirmation email via Resend
    let emailResult = { status: ticket.confirmationEmailStatus, message: "" };

    if (!isExisting) {
      const emailOutcome = await sendTicketConfirmationEmail({
        ticketNumber: ticket.ticketNumber,
        customerName: ticket.customerName,
        customerEmail: ticket.customerEmail,
        category: ticket.category,
        title: ticket.title,
        description: ticket.description,
        desiredResolution: ticket.desiredResolution,
        trackingUrl,
      });

      if (emailOutcome.status === "sent") {
        await repository.updateTicketEmailStatus(ticket.id, "sent", emailOutcome.id);
        emailResult = { status: "sent", message: "Confirmation email dispatched via Resend." };
      } else if (emailOutcome.status === "unconfigured") {
        await repository.updateTicketEmailStatus(ticket.id, "unconfigured", null, emailOutcome.message);
        emailResult = { status: "unconfigured", message: emailOutcome.message };
      } else {
        await repository.updateTicketEmailStatus(ticket.id, "failed", null, emailOutcome.error);
        emailResult = { status: "failed", message: emailOutcome.error };
      }
    }

    return NextResponse.json({
      success: true,
      isExisting,
      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        title: ticket.title,
        status: ticket.status,
        category: ticket.category,
        priority: ticket.priority,
        assignedDepartmentId: ticket.assignedDepartmentId,
        createdAt: ticket.createdAt,
        trackingUrl,
      },
      emailDelivery: emailResult,
    });
  } catch (error: any) {
    console.error("Ticket creation failed:", error);
    return NextResponse.json(
      { error: "Failed to persist canonical ticket", message: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Authentication required to view tickets." },
        { status: 401 }
      );
    }
    const currentRole = session.role;
    const userEmail = session.email;
    const userId = session.id;

    const tickets = await repository.getTickets(currentRole, userEmail, userId);

    return NextResponse.json({
      success: true,
      role: currentRole,
      data: tickets,
      count: tickets.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch tickets", message: error.message },
      { status: 500 }
    );
  }
}
