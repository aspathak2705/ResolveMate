import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const bootstrapSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email address required"),
  password: z.string().min(10, "Password must be at least 10 characters"),
});

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET() {
  try {
    const adminExists = await repository.hasAdministratorAccount();
    return NextResponse.json({
      bootstrapAvailable: !adminExists && Boolean(process.env.ADMIN_BOOTSTRAP_TOKEN?.trim()),
      administratorConfigured: adminExists,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Database unavailable", message: error.message },
      { status: error?.statusCode === 503 ? 503 : 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateLimited = checkRateLimit(req, "admin_bootstrap", 5, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const adminExists = await repository.hasAdministratorAccount();
    if (adminExists) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: "An administrator account already exists. One-time bootstrap is permanently disabled.",
        },
        { status: 403 }
      );
    }

    const configuredToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim();
    if (!configuredToken) {
      return NextResponse.json(
        {
          error: "Bootstrap token not configured",
          message: "Set ADMIN_BOOTSTRAP_TOKEN on the server or run `npm run admin:bootstrap` locally.",
        },
        { status: 503 }
      );
    }

    const providedToken = req.headers.get("x-bootstrap-token")?.trim();
    if (!providedToken || !safeCompare(providedToken, configuredToken)) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Invalid or missing x-bootstrap-token header." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = bootstrapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const admin = await repository.bootstrapFirstAdministrator({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });

    return NextResponse.json({
      success: true,
      message: "First administrator created. Bootstrap is now permanently disabled.",
      administrator: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Administrator bootstrap failed", message: error.message },
      { status: error?.statusCode === 503 ? 503 : 500 }
    );
  }
}
