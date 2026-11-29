import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    const currentRole = session?.role || "customer";
    const userEmail = session?.email || "sarah.jenkins@acmecorp.com";
    const userId = session?.id || "usr_customer_01";

    const { ticket, events, department, authorized } =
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
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch ticket details", message: error.message },
      { status: 500 }
    );
  }
}
