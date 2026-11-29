import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { proposeAction } from "@/lib/actions";
import { z } from "zod";

const proposeActionSchema = z.object({
  ticketId: z.string().min(1, "ticketId is required"),
  actionType: z.enum([
    "full_refund",
    "partial_refund",
    "replacement_dispatch",
    "store_credit",
    "return_label_generated",
    "apology_credit",
    "policy_override",
  ]),
  description: z.string().min(3, "Description is required"),
  amount: z.number().int().nonnegative().optional().default(0), // minor units
  currency: z.string().default("USD"),
  executionPayload: z.record(z.any()).optional().default({}),
  idempotencyKey: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentRole = session.role;
    const currentUserId = session.id;

    if (currentRole === "customer") {
      return NextResponse.json(
        { error: "Forbidden", message: "Customers cannot propose internal business actions." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = proposeActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid action payload", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await proposeAction({
      ticketId: parsed.data.ticketId,
      actionType: parsed.data.actionType,
      description: parsed.data.description,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      executionPayload: parsed.data.executionPayload,
      idempotencyKey: parsed.data.idempotencyKey,
      actorId: currentUserId,
      actorRole: currentRole,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    console.error("Propose action error:", error);
    return NextResponse.json(
      { error: "Failed to propose action", message: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
