import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/session";
import { DEMO_USERS } from "@/db/seed-data";
import { UserRole } from "@/lib/permissions";
import { z } from "zod";

const switchRoleSchema = z.object({
  role: z.enum(["customer", "employee", "supervisor", "administrator"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = switchRoleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid role specified" }, { status: 400 });
    }

    const targetRole = parsed.data.role as UserRole;
    const targetUser = DEMO_USERS.find((u) => u.role === targetRole) || DEMO_USERS[0];

    await setSessionCookie({
      id: targetUser.id,
      email: targetUser.email,
      name: targetUser.name,
      role: targetUser.role,
      employeeId: targetUser.employeeId,
      departmentId: targetUser.departmentId,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: targetUser.id,
        email: targetUser.email,
        name: targetUser.name,
        role: targetUser.role,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to switch role", message: error.message },
      { status: 500 }
    );
  }
}
