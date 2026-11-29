import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { approveActionBySupervisor, rejectActionBySupervisor } from "@/lib/supervisor";
import { z } from "zod";

const decideApprovalSchema = z.object({
  approvalId: z.string().min(1, "approvalId is required"),
  decision: z.enum(["approved", "rejected", "info_requested"]),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "supervisor" && session.role !== "administrator") {
      return NextResponse.json(
        { error: "Forbidden", message: "Supervisor or administrator authorization required." },
        { status: 403 }
      );
    }

    const currentRole = session.role;
    const currentUserId = session.id;

    const body = await req.json();
    const parsed = decideApprovalSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid approval payload", details: parsed.error.issues },
        { status: 400 }
      );
    }

    if (parsed.data.decision === "approved") {
      const result = await approveActionBySupervisor(
        parsed.data.approvalId,
        currentUserId,
        currentRole,
        parsed.data.notes
      );
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json(result);
    } else {
      const result = await rejectActionBySupervisor(
        parsed.data.approvalId,
        currentUserId,
        currentRole,
        parsed.data.notes || "Rejected by supervisor under policy exception limits."
      );
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json(result);
    }
  } catch (error: any) {
    console.error("Decide approval error:", error);
    return NextResponse.json(
      { error: "Approval decision failed", message: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
