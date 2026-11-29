import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";
import { UserRole } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Authentication required to access enterprise directory." },
        { status: 401 }
      );
    }
    const currentRole: UserRole = session.role;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const departmentId = searchParams.get("departmentId") || "all";
    const availabilityStatus = searchParams.get("availabilityStatus") || "all";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "12", 10);

    const result = await repository.getEmployees({
      search,
      departmentId,
      availabilityStatus,
      page,
      limit,
    });

    const departments = await repository.getDepartments();

    // SERVER-SIDE SECURITY BOUNDARY:
    // Sanitize records based on role. Customer must NEVER receive internal emails or manager relationships!
    const sanitizedEmployees = result.employees.map((emp) =>
      repository.sanitizeEmployeeForRole(emp, currentRole)
    );

    return NextResponse.json({
      success: true,
      role: currentRole,
      isCustomerView: currentRole === "customer",
      data: sanitizedEmployees,
      departments,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch directory", message: error.message },
      { status: 500 }
    );
  }
}
