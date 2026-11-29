import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { executeApprovedAction } from "@/lib/actions";
import { z } from "zod";

const executeActionSchema = z.object({
  actionId: z.string().min(1, "actionId is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role === "customer") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const currentRole = session.role;
    const currentUserId = session.id;

    const body = await req.json();
    const parsed = executeActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await executeApprovedAction(
      parsed.data.actionId,
      currentUserId,
      currentRole
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Action execution blocked" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      action: result.action,
    });
  } catch (error: any) {
    console.error("Execute action error:", error);
    return NextResponse.json(
      { error: "Action execution failed", message: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
