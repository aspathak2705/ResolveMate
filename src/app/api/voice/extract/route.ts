import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { callOpenRouterJSON, getOpenRouterConfig } from "@/lib/openrouter";

const transcriptSchema = z.object({
  transcript: z.string().optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "agent", "system"]),
        text: z.string(),
      })
    )
    .optional(),
});

const complaintExtractionSchema = z.object({
  customerName: z.string().default(""),
  customerEmail: z.string().default(""),
  orderNumber: z.string().default(""),
  category: z.enum([
    "Damaged Item",
    "Late Delivery",
    "Missing Component",
    "Billing Issue",
    "Incorrect Product",
    "Quality Defect",
    "General Complaint",
  ]),
  title: z.string().min(3),
  description: z.string().min(5),
  desiredResolution: z.string().default("Replacement or Full Refund"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json();
    const parsed = transcriptSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid conversation transcript format", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const fullTranscript =
      parsed.data.transcript ||
      parsed.data.messages?.map((m) => `${m.role.toUpperCase()}: ${m.text}`).join("\n") ||
      "";

    if (!fullTranscript.trim()) {
      return NextResponse.json(
        { error: "Transcript is empty. Complete a voice conversation before extracting." },
        { status: 400 }
      );
    }

    // Try OpenRouter structured extraction if configured
    const cfg = getOpenRouterConfig();
    if (cfg.configured) {
      const aiRes = await callOpenRouterJSON({
        systemPrompt:
          "Extract structured complaint fields from the voice transcript. Output strictly JSON. Never invent customer name, email, or order number if not stated in transcript (leave empty string if missing).",
        userPrompt: `Transcript:\n${fullTranscript}\n\nReturn JSON with keys: customerName, customerEmail, orderNumber, category (one of: "Damaged Item", "Late Delivery", "Missing Component", "Billing Issue", "Incorrect Product", "Quality Defect", "General Complaint"), title, description, desiredResolution, priority ("low" | "medium" | "high" | "urgent").`,
        schema: complaintExtractionSchema,
        temperature: 0.1,
        timeoutMs: 20000,
      });

      if (aiRes.ok) {
        const data = aiRes.data;
        return NextResponse.json({
          success: true,
          extractionSource: "openrouter_ai",
          aiModel: aiRes.model,
          extracted: {
            customerName: data.customerName || session?.name || "",
            customerEmail: data.customerEmail || session?.email || "",
            orderNumber: data.orderNumber || "",
            category: data.category,
            title: data.title,
            description: data.description,
            desiredResolution: data.desiredResolution,
            priority: data.priority,
          },
        });
      }
    }

    // Honest deterministic pattern extraction (no fake customer identity or fake order numbers)
    const emailMatch = fullTranscript.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/i);
    const orderMatch = fullTranscript.match(/(?:order|ord|order number|po|reference|ref|#)\s*[:#]?\s*([a-zA-Z0-9-]{4,16})/i);

    let category: z.infer<typeof complaintExtractionSchema>["category"] = "General Complaint";
    const lowerText = fullTranscript.toLowerCase();
    if (lowerText.includes("damage") || lowerText.includes("broken") || lowerText.includes("shattered") || lowerText.includes("cracked")) {
      category = "Damaged Item";
    } else if (lowerText.includes("late") || lowerText.includes("delay") || lowerText.includes("tracking") || lowerText.includes("where is")) {
      category = "Late Delivery";
    } else if (lowerText.includes("missing") || lowerText.includes("incomplete") || lowerText.includes("shortage")) {
      category = "Missing Component";
    } else if (lowerText.includes("charge") || lowerText.includes("double") || lowerText.includes("billing") || lowerText.includes("overcharge")) {
      category = "Billing Issue";
    } else if (lowerText.includes("wrong") || lowerText.includes("incorrect") || lowerText.includes("different item")) {
      category = "Incorrect Product";
    } else if (lowerText.includes("quality") || lowerText.includes("defective") || lowerText.includes("malfunction")) {
      category = "Quality Defect";
    }

    let desiredResolution = "Replacement or Full Refund";
    if (lowerText.includes("refund") && !lowerText.includes("replace")) {
      desiredResolution = "Full Refund";
    } else if (lowerText.includes("replace") || lowerText.includes("replacement") || lowerText.includes("reship")) {
      desiredResolution = "Replacement Dispatch";
    } else if (lowerText.includes("store credit") || lowerText.includes("credit")) {
      desiredResolution = "Store Credit";
    }

    let priority: "low" | "medium" | "high" | "urgent" = "medium";
    if (lowerText.includes("urgent") || lowerText.includes("asap") || lowerText.includes("furious") || lowerText.includes("immediately")) {
      priority = "urgent";
    } else if (category === "Damaged Item" || category === "Billing Issue") {
      priority = "high";
    }

    const extractedOrder = orderMatch ? orderMatch[1].toUpperCase() : "";

    return NextResponse.json({
      success: true,
      extractionSource: "rule_based_fallback",
      extracted: {
        customerName: session?.name || "",
        customerEmail: emailMatch ? emailMatch[1] : session?.email || "",
        orderNumber: extractedOrder,
        category,
        title: extractedOrder ? `${category}: Issue with Order ${extractedOrder}` : `${category} Complaint`,
        description: fullTranscript.trim(),
        desiredResolution,
        priority,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to extract voice complaint", message: error.message },
      { status: 500 }
    );
  }
}
