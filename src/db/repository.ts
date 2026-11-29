import {
  SEED_DEPARTMENTS,
  SEED_POLICIES,
  DEMO_USERS,
  generateSeedEmployees,
  SeedDepartment,
  SeedEmployee,
  SeedPolicy,
} from "./seed-data";
import { UserRole } from "@/lib/permissions";

// In-memory persistent cache for zero-friction local and cloud preview
let departmentsData: SeedDepartment[] = [...SEED_DEPARTMENTS];
let employeesData: SeedEmployee[] = generateSeedEmployees();
let policiesData: SeedPolicy[] = [...SEED_POLICIES];

export interface EmployeeFilterOptions {
  search?: string;
  departmentId?: string;
  availabilityStatus?: string;
  activeStatus?: boolean;
  role?: string;
  page?: number;
  limit?: number;
}

export const repository = {
  // Departments
  async getDepartments(): Promise<SeedDepartment[]> {
    return departmentsData;
  },

  async getDepartmentById(id: string): Promise<SeedDepartment | null> {
    return departmentsData.find((d) => d.id === id) || null;
  },

  // Employees
  async getEmployees(options: EmployeeFilterOptions = {}): Promise<{
    employees: SeedEmployee[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      search = "",
      departmentId,
      availabilityStatus,
      activeStatus,
      page = 1,
      limit = 12,
    } = options;

    let filtered = [...employeesData];

    if (departmentId && departmentId !== "all") {
      filtered = filtered.filter((e) => e.departmentId === departmentId);
    }

    if (availabilityStatus && availabilityStatus !== "all") {
      filtered = filtered.filter((e) => e.availabilityStatus === availabilityStatus);
    }

    if (activeStatus !== undefined) {
      filtered = filtered.filter((e) => e.activeStatus === activeStatus);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q) ||
          e.skills.some((s) => s.toLowerCase().includes(q)) ||
          e.responsibilities.some((r) => r.toLowerCase().includes(q))
      );
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      employees: paginated,
      total,
      page,
      limit,
      totalPages,
    };
  },

  async getEmployeeById(id: string): Promise<SeedEmployee | null> {
    return employeesData.find((e) => e.id === id || e.employeeId === id) || null;
  },

  /**
   * Sanitizes employee record based on viewer's role.
   * If customer, workEmail and confidential manager IDs are hidden.
   */
  sanitizeEmployeeForRole(employee: SeedEmployee, role: UserRole): Partial<SeedEmployee> {
    if (role === "customer") {
      const { workEmail, managerId, supervisorId, ...safe } = employee;
      return safe;
    }
    return employee;
  },

  // Policies
  async getPolicies(departmentId?: string): Promise<SeedPolicy[]> {
    if (departmentId && departmentId !== "all") {
      return policiesData.filter((p) => p.departmentId === departmentId);
    }
    return policiesData;
  },

  async getPolicyById(id: string): Promise<SeedPolicy | null> {
    return policiesData.find((p) => p.id === id || p.code === id) || null;
  },

  // Users
  async getUserByEmail(email: string) {
    return DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async getUserById(id: string) {
    return DEMO_USERS.find((u) => u.id === id) || null;
  },
};
