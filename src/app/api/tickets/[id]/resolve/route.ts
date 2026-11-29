import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { resolveTicketWithVerification } from "@/lib/resolution";
import { z } from "zod";

const resolveTicketSchema = z.object({
  resolutionOutcome: z.string().min(5, "A clear resolution outcome description (min 5 chars) is required"),
  notifyCustomer: z.boolean().optional().default(true),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "supervisor" && session.role !== "administrator") {
      return NextResponse.json(
        { error: "Forbidden", message: "Only supervisors or administrators can execute final ticket resolution." },
        { status: 403 }
      );
    }

    const currentRole = session.role;
    const currentUserId = session.id;

    const body = await req.json();
    const parsed = resolveTicketSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await resolveTicketWithVerification({
      ticketId: params.id,
      resolutionOutcome: parsed.data.resolutionOutcome,
      actorId: currentUserId,
      actorRole: currentRole,
      notifyCustomer: parsed.data.notifyCustomer,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Resolution verification failed" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      ticket: result.ticket,
      emailDelivery: result.emailDelivery,
    });
  } catch (error: any) {
    console.error("Resolve ticket error:", error);
    return NextResponse.json(
      { error: "Ticket resolution failed", message: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
