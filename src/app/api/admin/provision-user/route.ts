import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";
import { z } from "zod";

const provisionSchema = z.object({
  employeeId: z.string().min(1, "employeeId from directory is required"),
  email: z.string().email("Valid work email required"),
  name: z.string().min(2, "Full name required"),
  role: z.enum(["employee", "supervisor"]),
  tempPassword: z.string().min(8, "Temporary password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();

    // Strict Authorization Boundary: Only verified administrators can provision staff
    if (!session || session.role !== "administrator") {
      return NextResponse.json(
        { error: "Forbidden", message: "Only administrators are authorized to provision staff accounts." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = provisionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const staffUser = await repository.provisionStaffUser({
      employeeId: parsed.data.employeeId,
      email: parsed.data.email,
      name: parsed.data.name,
      role: parsed.data.role,
      tempPassword: parsed.data.tempPassword,
      adminUserId: session.id,
    });

    return NextResponse.json({
      success: true,
      message: `Account for ${staffUser.name} provisioned successfully with role '${staffUser.role}'.`,
      user: staffUser,
    });
  } catch (error: any) {
    console.error("Provisioning error:", error);
    return NextResponse.json(
      { error: "Account provisioning failed", message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
