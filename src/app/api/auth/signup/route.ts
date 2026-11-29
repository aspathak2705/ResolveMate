import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { setSessionCookie } from "@/lib/session";
import { checkRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const signupSchema = z
  .object({
    name: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("A valid email address is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function POST(req: NextRequest) {
  try {
    const rateLimited = checkRateLimit(req, "auth_signup", 5, 15 * 60 * 1000);
    if (rateLimited) return rateLimited;

    const body = await req.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    // Strict Server-Side Role Enforcement:
    // Public signup is exclusively permitted to register as 'customer'.
    // Privileged roles (employee, supervisor, administrator) cannot be self-assigned.
    const user = await repository.createUser({
      name,
      email,
      password,
      role: "customer",
      employeeId: null,
      departmentId: null,
    });

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      employeeId: null,
      departmentId: null,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      redirectTo: "/portal",
    });
  } catch (error: any) {
    if (error.message?.includes("already exists") || error.message?.includes("already registered")) {
      return NextResponse.json(
        { error: "An account with this email address already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const status = error?.statusCode === 503 ? 503 : 500;
    console.error("Signup error:", error.message);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Database temporarily unavailable. Check network/DNS access to Neon PostgreSQL."
            : "Registration failed",
        message: error.message || "Internal server error",
      },
      { status }
    );
  }
}
