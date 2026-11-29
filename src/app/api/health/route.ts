import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/db/index";
import { getOpenRouterConfig } from "@/lib/openrouter";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbHealth = await checkDatabaseHealth();
  const openRouter = getOpenRouterConfig();

  const elevenLabsConfigured = Boolean(
    process.env.ELEVENLABS_API_KEY?.trim() && process.env.ELEVENLABS_AGENT_ID?.trim()
  );
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const googleFormsWebhookConfigured = Boolean(
    process.env.GOOGLE_FORMS_WEBHOOK_SECRET?.trim() ||
      process.env.RESOLVEMATE_WEBHOOK_SECRET?.trim()
  );

  return NextResponse.json({
    status: dbHealth.connected ? "operational" : "degraded",
    database: dbHealth,
    integrations: {
      openrouter: {
        configured: openRouter.configured,
        baseUrl: openRouter.baseUrl,
        model: openRouter.model,
      },
      elevenlabs: {
        configured: elevenLabsConfigured,
      },
      resend: {
        configured: resendConfigured,
      },
      googleFormsWebhook: {
        configured: googleFormsWebhookConfigured,
      },
    },
  });
}
