import { z } from "zod";

export interface OpenRouterConfig {
  configured: boolean;
  apiKey: string | null;
  baseUrl: string;
  model: string;
}

export function getOpenRouterConfig(): OpenRouterConfig {
  const apiKey =
    process.env.LLM_API_KEY?.trim() ||
    process.env.OPENROUTER_API_KEY?.trim() ||
    null;

  const baseUrl = (
    process.env.base_url?.trim() ||
    process.env.OPENROUTER_BASE_URL?.trim() ||
    process.env.LLM_BASE_URL?.trim() ||
    "https://openrouter.ai/api/v1"
  ).replace(/\/+$/, "");

  const model =
    process.env.LLM_MODEL?.trim() ||
    process.env.OPENROUTER_MODEL?.trim() ||
    "nvidia/nemotron-3.5-lightning:free";

  return {
    configured: Boolean(apiKey && baseUrl && model),
    apiKey,
    baseUrl,
    model,
  };
}

export type OpenRouterErrorType =
  | "unconfigured"
  | "timeout"
  | "rate_limit"
  | "auth_error"
  | "http_error"
  | "invalid_json"
  | "schema_validation_error"
  | "network_error";

export type OpenRouterResult<T> =
  | {
      ok: true;
      data: T;
      model: string;
      baseUrl: string;
      usage?: Record<string, unknown>;
    }
  | {
      ok: false;
      errorType: OpenRouterErrorType;
      message: string;
      model: string;
      baseUrl: string;
    };

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function callOpenRouterJSON<T>(params: {
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
  timeoutMs?: number;
}): Promise<OpenRouterResult<T>> {
  const cfg = getOpenRouterConfig();

  if (!cfg.configured || !cfg.apiKey) {
    return {
      ok: false,
      errorType: "unconfigured",
      message: "LLM_API_KEY is not configured in environment.",
      model: cfg.model,
      baseUrl: cfg.baseUrl,
    };
  }

  const endpoint = `${cfg.baseUrl}/chat/completions`;
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": appUrl,
        "X-Title": "ResolveMate",
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: params.temperature ?? 0.2,
        messages: [
          { role: "system", content: params.systemPrompt },
          { role: "user", content: params.userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(params.timeoutMs ?? 45000),
    });

    if (!response.ok) {
      const status = response.status;
      let errDetail = response.statusText;
      try {
        const errBody = await response.json();
        errDetail = errBody?.error?.message || errDetail;
      } catch {
        // ignore body parse failure
      }

      const errorType: OpenRouterErrorType =
        status === 401 || status === 403
          ? "auth_error"
          : status === 429
          ? "rate_limit"
          : "http_error";

      return {
        ok: false,
        errorType,
        message: `OpenRouter ${status}: ${errDetail}`,
        model: cfg.model,
        baseUrl: cfg.baseUrl,
      };
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      return {
        ok: false,
        errorType: "invalid_json",
        message: "OpenRouter returned an empty message content.",
        model: cfg.model,
        baseUrl: cfg.baseUrl,
      };
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(extractJsonString(content));
    } catch (parseErr: any) {
      return {
        ok: false,
        errorType: "invalid_json",
        message: `Model output was not valid JSON: ${parseErr.message}`,
        model: cfg.model,
        baseUrl: cfg.baseUrl,
      };
    }

    const validated = params.schema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        ok: false,
        errorType: "schema_validation_error",
        message: `OpenRouter JSON failed Zod validation: ${validated.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; ")}`,
        model: cfg.model,
        baseUrl: cfg.baseUrl,
      };
    }

    return {
      ok: true,
      data: validated.data,
      model: payload?.model || cfg.model,
      baseUrl: cfg.baseUrl,
      usage: payload?.usage,
    };
  } catch (err: any) {
    const isTimeout =
      err?.name === "TimeoutError" ||
      err?.name === "AbortError" ||
      String(err?.message || "").toLowerCase().includes("timeout");

    return {
      ok: false,
      errorType: isTimeout ? "timeout" : "network_error",
      message: err?.message || "OpenRouter request failed",
      model: cfg.model,
      baseUrl: cfg.baseUrl,
    };
  }
}
