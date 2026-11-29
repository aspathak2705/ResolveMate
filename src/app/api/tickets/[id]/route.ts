import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(req.url);
    const queryEmail = searchParams.get("email");

    if (!session && !queryEmail) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Authentication or verified email required to track ticket." },
        { status: 401 }
      );
    }

    const currentRole = session?.role || "customer";
    const userEmail = session?.email || queryEmail || "";
    const userId = session?.id || "anonymous";

    const { ticket, events, department, actions, approvals, authorized } =
      await repository.getTicketDetails(params.id, currentRole, userEmail, userId);

    if (!ticket) {
      return NextResponse.json(
        { error: "Ticket not found or unauthorized" },
        { status: authorized === false ? 403 : 404 }
      );
    }

    return NextResponse.json({
      success: true,
      role: currentRole,
      ticket,
      events,
      department,
      actions,
      approvals,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch ticket details", message: error.message },
      { status: 500 }
    );
  }
}
