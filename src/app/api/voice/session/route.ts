import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  const agentId = process.env.ELEVENLABS_AGENT_ID?.trim();
  const phoneNumberId = process.env.ELEVENLABS_PHONE_NUMBER_ID?.trim();

  if (!apiKey || !agentId) {
    return NextResponse.json({
      configured: false,
      message: "ElevenLabs API Key or Agent ID is not configured in environment.",
      hasApiKey: !!apiKey,
      hasAgentId: !!agentId,
      hasPhoneNumberId: !!phoneNumberId,
    });
  }

  try {
    // Generate secure signed URL for client WebSocket connection without exposing API key to client
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        headers: {
          "xi-api-key": apiKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      const isMissingPerm = errorText.includes("missing_permissions") || errorText.includes("convai_write");
      return NextResponse.json(
        {
          configured: false,
          error: isMissingPerm
            ? "ElevenLabs API key is missing the 'convai_write' permission required for signed voice sessions."
            : "ElevenLabs API returned error when generating signed session URL",
          details: errorText,
          status: response.status,
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      configured: true,
      signedUrl: data.signed_url,
      agentId,
      telephonyConfigured: !!phoneNumberId,
      phoneNumberId: phoneNumberId || null,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        configured: true,
        error: "Failed to connect to ElevenLabs API",
        message: error.message,
      },
      { status: 500 }
    );
  }
}
