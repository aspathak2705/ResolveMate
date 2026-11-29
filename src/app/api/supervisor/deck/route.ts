import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getSupervisorControlDeck } from "@/lib/supervisor";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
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

    const deckData = await getSupervisorControlDeck(currentRole);

    return NextResponse.json({
      success: true,
      role: currentRole,
      ...deckData,
    });
  } catch (error: any) {
    console.error("Supervisor deck error:", error);
    return NextResponse.json(
      { error: "Failed to load supervisor deck", message: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
