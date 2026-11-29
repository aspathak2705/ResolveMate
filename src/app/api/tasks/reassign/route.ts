import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { reassignInvestigationTask } from "@/lib/supervisor";
import { z } from "zod";

const reassignTaskSchema = z.object({
  taskId: z.string().min(1, "taskId is required"),
  newEmployeeId: z.string().min(1, "newEmployeeId is required"),
  reason: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "supervisor" && session.role !== "administrator") {
      return NextResponse.json(
        { error: "Forbidden", message: "Only supervisors or administrators can reassign tasks." },
        { status: 403 }
      );
    }

    const currentRole = session.role;
    const currentUserId = session.id;

    const body = await req.json();
    const parsed = reassignTaskSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await reassignInvestigationTask(
      parsed.data.taskId,
      parsed.data.newEmployeeId,
      currentUserId,
      currentRole,
      parsed.data.reason
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      task: result.task,
    });
  } catch (error: any) {
    console.error("Reassign task error:", error);
    return NextResponse.json(
      { error: "Task reassignment failed", message: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
