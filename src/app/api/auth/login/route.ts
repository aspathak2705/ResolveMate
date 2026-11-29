import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { setSessionCookie } from "@/lib/session";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const rateLimited = checkRateLimit(req, "auth_login", 10, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password format", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const user = await repository.authenticateUser(email, password);

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password. Please verify your credentials." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      employeeId: user.employeeId,
      departmentId: user.departmentId,
    });

    // Determine appropriate authorized workspace redirect
    const redirectTo = user.role === "customer" ? "/portal" : "/investigations";

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      redirectTo,
    });
  } catch (error: any) {
    const status = error?.statusCode === 503 ? 503 : 500;
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Database temporarily unavailable. Check network/DNS access to Neon PostgreSQL."
            : "Login failed",
        message: error.message,
      },
      { status }
    );
  }
}
