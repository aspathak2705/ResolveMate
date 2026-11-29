import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const currentRole = session?.role || "administrator";

    // Server-side permission check:
    if (!hasPermission(currentRole, "POLICIES_VIEW")) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: "Company operational policies and authorization thresholds are confidential internal intelligence.",
          role: currentRole,
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const departmentId = searchParams.get("departmentId") || undefined;

    const policies = await repository.getPolicies(departmentId);
    const departments = await repository.getDepartments();

    return NextResponse.json({
      success: true,
      role: currentRole,
      policies,
      departments,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch policies", message: error.message },
      { status: 500 }
    );
  }
}
