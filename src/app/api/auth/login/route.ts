import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { setSessionCookie } from "@/lib/session";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password format", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const user = await repository.getUserByEmail(email);

    if (!user) {
      return NextResponse.json(
        { error: "Account not found with this email" },
        { status: 401 }
      );
    }

    // In demo environment, accept 'password123' or any password for demo users
    if (password !== "password123" && password !== "demo") {
      return NextResponse.json(
        { error: "Invalid credentials. Use 'password123' for demo users." },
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

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Login failed", message: error.message },
      { status: 500 }
    );
  }
}
