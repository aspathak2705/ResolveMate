import {
  eq,
  and,
  or,
  ilike,
  desc,
  asc,
  sql,
  inArray,
} from "drizzle-orm";
import { db, DatabaseUnavailableError } from "./index";
import {
  users,
  departments,
  employees,
  companyPolicies,
  tickets,
  tasks,
  investigationResponses,
  actions,
  approvals,
  ticketEvents,
  auditHistory,
} from "./schema";
import {
  SeedDepartment,
  SeedEmployee,
  SeedPolicy,
} from "./seed-data";
import { UserRole } from "@/lib/permissions";
import bcrypt from "bcryptjs";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  employeeId?: string | null;
  departmentId?: string | null;
  createdAt: Date;
}

export interface TicketRecord {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  status:
    | "submitted"
    | "triaged"
    | "investigating"
    | "action_pending"
    | "action_approved"
    | "verifying"
    | "resolved"
    | "closed";
  assignedDepartmentId: string | null;
  assignedEmployeeId: string | null;
  aiConfidenceScore: number;
  aiSummary: string | null;
  desiredResolution: string | null;
  idempotencyKey: string | null;
  confirmationEmailStatus: "sent" | "failed" | "unconfigured" | "pending";
  confirmationEmailId: string | null;
  investigationPlan: any | null;
  investigationStatus:
    | "not_started"
    | "planning"
    | "in_investigation"
    | "clarification_needed"
    | "reassessing"
    | "escalated_to_supervisor"
    | "ready_for_action";
  escalationReason: string | null;
  escalatedSupervisorId: string | null;
  isConfidential: boolean;
  resolutionStatus:
    | "unresolved"
    | "action_pending"
    | "action_approved"
    | "action_executed"
    | "verifying"
    | "verified"
    | "resolved";
  resolutionOutcome: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActionRecord {
  id: string;
  ticketId: string;
  actionType:
    | "full_refund"
    | "partial_refund"
    | "replacement_dispatch"
    | "store_credit"
    | "return_label_generated"
    | "apology_credit"
    | "policy_override";
  description: string;
  amount: number;
  currency: string;
  status:
    | "proposed"
    | "pending_approval"
    | "approved"
    | "executed"
    | "failed"
    | "rejected"
    | "cancelled";
  idempotencyKey: string | null;
  verificationStatus: "unverified" | "verifying" | "verified" | "failed";
  verificationDetails: Record<string, any>;
  providerReference: string | null;
  executedBy: string | null;
  executionPayload: Record<string, any>;
  executedAt: Date | null;
  cancelledAt: Date | null;
  cancelledBy: string | null;
  createdAt: Date;
}

export interface ApprovalRecord {
  id: string;
  ticketId: string;
  actionId: string;
  requestedByEmployeeId: string | null;
  supervisorId: string | null;
  status: "pending" | "approved" | "rejected" | "info_requested";
  reason: string | null;
  supervisorNotes: string | null;
  decidedAt: Date | null;
  createdAt: Date;
}

export interface TicketEventRecord {
  id: string;
  ticketId: string;
  eventType: string;
  actorType: "ai_teammate" | "customer" | "employee" | "supervisor" | "system";
  actorId: string | null;
  actorName: string;
  title: string;
  detail: string | null;
  isCustomerVisible: boolean;
  metadata: Record<string, any>;
  createdAt: Date;
}

export interface AuditRecord {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  userId: string | null;
  userRole: string | null;
  ipAddress: string | null;
  beforeState?: Record<string, any> | null;
  afterState?: Record<string, any> | null;
  createdAt: Date;
}

export interface TaskRecord {
  id: string;
  ticketId: string;
  departmentId: string;
  assignedEmployeeId: string;
  title: string;
  instructions: string;
  taskType:
    | "physical_inspection"
    | "carrier_trace"
    | "warehouse_inventory_audit"
    | "payment_gateway_trace"
    | "customer_contact";
  status: "pending" | "in_progress" | "completed" | "blocked";
  priority: "low" | "normal" | "high" | "urgent";
  dependencies: string[];
  deadlineSlaHours: number;
  emailNotificationStatus: "sent" | "failed" | "unconfigured" | "pending";
  emailNotificationId: string | null;
  dueAt: Date;
  completedAt: Date | null;
  createdAt: Date;
}

export interface InvestigationResponseRecord {
  id: string;
  taskId: string;
  ticketId: string;
  employeeId: string;
  responseId: string;
  findingSummary: string;
  rootCauseCategory: string;
  faultAttribution: string;
  recommendedAction: string | null;
  requiresFollowup: boolean;
  nextDepartmentId: string | null;
  rawFormPayload: Record<string, any>;
  evidenceAttachments: any[];
  isInternalOnly: boolean;
  createdAt: Date;
}

export interface EmployeeFilterOptions {
  search?: string;
  departmentId?: string;
  availabilityStatus?: string;
  activeStatus?: boolean;
  role?: string;
  page?: number;
  limit?: number;
}

export interface CreateTicketInput {
  customerId?: string;
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  title: string;
  description: string;
  desiredResolution?: string;
  idempotencyKey?: string;
  intakeChannel?: "voice" | "written";
}

function wrapDbError(err: unknown, context: string): never {
  if (err instanceof DatabaseUnavailableError) throw err;
  const code = (err as any)?.code;
  const message = (err as any)?.message || String(err);
  if (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "28P01" ||
    code === "42P01" ||
    message.includes("password authentication failed") ||
    message.includes("does not exist")
  ) {
    throw new DatabaseUnavailableError(
      `Neon PostgreSQL unavailable during ${context}: ${message}`,
      err
    );
  }
  throw err;
}

function mapEmployeeRow(row: typeof employees.$inferSelect): SeedEmployee {
  return {
    id: row.id,
    employeeId: row.employeeId,
    fullName: row.fullName,
    workEmail: row.workEmail,
    designation: row.designation,
    departmentId: row.departmentId,
    managerId: row.managerId,
    supervisorId: row.supervisorId,
    responsibilities: Array.isArray(row.responsibilities)
      ? (row.responsibilities as string[])
      : [],
    skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
    availabilityStatus: row.availabilityStatus as SeedEmployee["availabilityStatus"],
    activeStatus: row.activeStatus,
    isDemoRecord: row.isDemoRecord,
  };
}

function mapTicketRow(row: typeof tickets.$inferSelect): TicketRecord {
  return {
    id: row.id,
    ticketNumber: row.ticketNumber,
    title: row.title,
    description: row.description,
    customerId: row.customerId,
    customerEmail: row.customerEmail,
    customerName: row.customerName,
    orderNumber: row.orderNumber,
    category: row.category,
    priority: row.priority as TicketRecord["priority"],
    status: row.status as TicketRecord["status"],
    assignedDepartmentId: row.assignedDepartmentId,
    assignedEmployeeId: row.assignedEmployeeId,
    aiConfidenceScore: row.aiConfidenceScore ?? 85,
    aiSummary: row.aiSummary,
    desiredResolution: row.desiredResolution,
    idempotencyKey: row.idempotencyKey,
    confirmationEmailStatus: (row.confirmationEmailStatus || "pending") as TicketRecord["confirmationEmailStatus"],
    confirmationEmailId: row.confirmationEmailId,
    investigationPlan: row.investigationPlan,
    investigationStatus: (row.investigationStatus || "not_started") as TicketRecord["investigationStatus"],
    escalationReason: row.escalationReason,
    escalatedSupervisorId: row.escalatedSupervisorId,
    isConfidential: row.isConfidential ?? false,
    resolutionStatus: (row.resolutionStatus || "unresolved") as TicketRecord["resolutionStatus"],
    resolutionOutcome: row.resolutionOutcome,
    resolvedAt: row.resolvedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapTaskRow(row: typeof tasks.$inferSelect): TaskRecord {
  return {
    id: row.id,
    ticketId: row.ticketId,
    departmentId: row.departmentId,
    assignedEmployeeId: row.assignedEmployeeId || "",
    title: row.title,
    instructions: row.instructions,
    taskType: row.taskType as TaskRecord["taskType"],
    status: row.status as TaskRecord["status"],
    priority: row.priority as TaskRecord["priority"],
    dependencies: Array.isArray(row.dependencies) ? (row.dependencies as string[]) : [],
    deadlineSlaHours: row.deadlineSlaHours ?? 24,
    emailNotificationStatus: (row.emailNotificationStatus || "pending") as TaskRecord["emailNotificationStatus"],
    emailNotificationId: row.emailNotificationId,
    dueAt: row.dueAt || new Date(),
    completedAt: row.completedAt,
    createdAt: row.createdAt,
  };
}

function mapResponseRow(
  row: typeof investigationResponses.$inferSelect
): InvestigationResponseRecord {
  return {
    id: row.id,
    taskId: row.taskId,
    ticketId: row.ticketId,
    employeeId: row.employeeId,
    responseId: row.responseId || "",
    findingSummary: row.findingSummary,
    rootCauseCategory: row.rootCauseCategory,
    faultAttribution: row.faultAttribution,
    recommendedAction: row.recommendedAction,
    requiresFollowup: row.requiresFollowup ?? false,
    nextDepartmentId: row.nextDepartmentId,
    rawFormPayload: (row.rawFormPayload as Record<string, any>) || {},
    evidenceAttachments: Array.isArray(row.evidenceAttachments)
      ? (row.evidenceAttachments as any[])
      : [],
    isInternalOnly: row.isInternalOnly ?? true,
    createdAt: row.createdAt,
  };
}

function mapActionRow(row: typeof actions.$inferSelect): ActionRecord {
  return {
    id: row.id,
    ticketId: row.ticketId,
    actionType: row.actionType as ActionRecord["actionType"],
    description: row.description,
    amount: row.amount ?? 0,
    currency: row.currency || "USD",
    status: (row.status || "proposed") as ActionRecord["status"],
    idempotencyKey: row.idempotencyKey,
    verificationStatus: (row.verificationStatus || "unverified") as ActionRecord["verificationStatus"],
    verificationDetails: (row.verificationDetails as Record<string, any>) || {},
    providerReference: row.providerReference,
    executedBy: row.executedBy,
    executionPayload: (row.executionPayload as Record<string, any>) || {},
    executedAt: row.executedAt,
    cancelledAt: row.cancelledAt,
    cancelledBy: row.cancelledBy,
    createdAt: row.createdAt,
  };
}

function mapApprovalRow(row: typeof approvals.$inferSelect): ApprovalRecord {
  return {
    id: row.id,
    ticketId: row.ticketId,
    actionId: row.actionId,
    requestedByEmployeeId: row.requestedByEmployeeId,
    supervisorId: row.supervisorId,
    status: (row.status || "pending") as ApprovalRecord["status"],
    reason: row.reason,
    supervisorNotes: row.supervisorNotes,
    decidedAt: row.decidedAt,
    createdAt: row.createdAt,
  };
}

function mapEventRow(row: typeof ticketEvents.$inferSelect): TicketEventRecord {
  return {
    id: row.id,
    ticketId: row.ticketId,
    eventType: row.eventType,
    actorType: row.actorType as TicketEventRecord["actorType"],
    actorId: row.actorId,
    actorName: row.actorName,
    title: row.title,
    detail: row.detail,
    isCustomerVisible: row.isCustomerVisible,
    metadata: (row.metadata as Record<string, any>) || {},
    createdAt: row.createdAt,
  };
}

function mapAuditRow(row: typeof auditHistory.$inferSelect): AuditRecord {
  return {
    id: row.id,
    entityType: row.entityType,
    entityId: row.entityId,
    action: row.action,
    userId: row.userId,
    userRole: row.userRole,
    ipAddress: row.ipAddress,
    beforeState: (row.beforeState as Record<string, any> | null) ?? null,
    afterState: (row.afterState as Record<string, any> | null) ?? null,
    createdAt: row.createdAt,
  };
}

export const repository = {
  // === DEPARTMENTS ===
  async getDepartments(): Promise<SeedDepartment[]> {
    try {
      const rows = await db
        .select()
        .from(departments)
        .where(eq(departments.active, true))
        .orderBy(asc(departments.name));
      return rows.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        description: d.description,
        headEmployeeId: d.headEmployeeId || "",
        slaHours: d.slaHours,
      }));
    } catch (err) {
      wrapDbError(err, "getDepartments");
    }
  },

  async getDepartmentById(id: string): Promise<SeedDepartment | null> {
    try {
      const rows = await db
        .select()
        .from(departments)
        .where(eq(departments.id, id))
        .limit(1);
      if (!rows[0]) return null;
      const d = rows[0];
      return {
        id: d.id,
        name: d.name,
        code: d.code,
        description: d.description,
        headEmployeeId: d.headEmployeeId || "",
        slaHours: d.slaHours,
      };
    } catch (err) {
      wrapDbError(err, "getDepartmentById");
    }
  },

  // === EMPLOYEES ===
  async getEmployees(options: EmployeeFilterOptions = {}): Promise<{
    employees: SeedEmployee[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const conditions = [];
      if (options.departmentId && options.departmentId !== "all") {
        conditions.push(eq(employees.departmentId, options.departmentId));
      }
      if (options.availabilityStatus && options.availabilityStatus !== "all") {
        conditions.push(eq(employees.availabilityStatus, options.availabilityStatus));
      }
      if (options.activeStatus !== undefined) {
        conditions.push(eq(employees.activeStatus, options.activeStatus));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const rows = whereClause
        ? await db.select().from(employees).where(whereClause).orderBy(asc(employees.employeeId))
        : await db.select().from(employees).orderBy(asc(employees.employeeId));

      let mapped = rows.map(mapEmployeeRow);

      if (options.search && options.search.trim().length > 0) {
        const q = options.search.toLowerCase().trim();
        mapped = mapped.filter(
          (emp) =>
            emp.fullName.toLowerCase().includes(q) ||
            emp.employeeId.toLowerCase().includes(q) ||
            emp.designation.toLowerCase().includes(q) ||
            emp.skills.some((s) => s.toLowerCase().includes(q)) ||
            emp.responsibilities.some((r) => r.toLowerCase().includes(q))
        );
      }

      const page = Math.max(1, options.page || 1);
      const limit = Math.max(1, options.limit || 20);
      const total = mapped.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const start = (page - 1) * limit;
      const paginated = mapped.slice(start, start + limit);

      return { employees: paginated, total, page, limit, totalPages };
    } catch (err) {
      wrapDbError(err, "getEmployees");
    }
  },

  async getEmployeeById(id: string): Promise<SeedEmployee | null> {
    try {
      const rows = await db
        .select()
        .from(employees)
        .where(or(eq(employees.id, id), eq(employees.employeeId, id)))
        .limit(1);
      return rows[0] ? mapEmployeeRow(rows[0]) : null;
    } catch (err) {
      wrapDbError(err, "getEmployeeById");
    }
  },

  sanitizeEmployeeForRole(employee: SeedEmployee, role: UserRole): Partial<SeedEmployee> {
    if (role === "customer") {
      return {
        id: employee.id,
        fullName: employee.fullName,
        designation: employee.designation,
        departmentId: employee.departmentId,
      };
    }
    return employee;
  },

  // === POLICIES ===
  async getPolicies(departmentId?: string): Promise<SeedPolicy[]> {
    try {
      const rows = departmentId
        ? await db
            .select()
            .from(companyPolicies)
            .where(and(eq(companyPolicies.isActive, true), eq(companyPolicies.departmentId, departmentId)))
        : await db.select().from(companyPolicies).where(eq(companyPolicies.isActive, true));

      return rows.map((p) => ({
        id: p.id,
        code: p.code,
        title: p.title,
        category: p.category,
        departmentId: p.departmentId,
        content: p.content,
        maxRefundAmount: p.maxRefundAmount ?? 0,
        requiresSupervisorApproval: p.requiresSupervisorApproval ?? false,
        slaHours: p.slaHours ?? 24,
        isActive: p.isActive ?? true,
      }));
    } catch (err) {
      wrapDbError(err, "getPolicies");
    }
  },

  async getPolicyById(id: string): Promise<SeedPolicy | null> {
    try {
      const rows = await db
        .select()
        .from(companyPolicies)
        .where(eq(companyPolicies.id, id))
        .limit(1);
      if (!rows[0]) return null;
      const p = rows[0];
      return {
        id: p.id,
        code: p.code,
        title: p.title,
        category: p.category,
        departmentId: p.departmentId,
        content: p.content,
        maxRefundAmount: p.maxRefundAmount ?? 0,
        requiresSupervisorApproval: p.requiresSupervisorApproval ?? false,
        slaHours: p.slaHours ?? 24,
        isActive: p.isActive ?? true,
      };
    } catch (err) {
      wrapDbError(err, "getPolicyById");
    }
  },

  // === USERS & AUTHENTICATION ===
  async hasAdministratorAccount(): Promise<boolean> {
    try {
      const rows = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, "administrator"))
        .limit(1);
      return rows.length > 0;
    } catch (err) {
      wrapDbError(err, "hasAdministratorAccount");
    }
  },

  async bootstrapFirstAdministrator(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<Omit<UserRecord, "passwordHash">> {
    try {
      const alreadyExists = await this.hasAdministratorAccount();
      if (alreadyExists) {
        throw new Error("Administrator account already exists. Bootstrap is permanently disabled.");
      }

      const normalizedEmail = input.email.toLowerCase().trim();
      const existingEmail = await this.getUserByEmail(normalizedEmail);
      if (existingEmail) {
        throw new Error("An account with this email already exists.");
      }

      const newId = `usr_admin_${Date.now()}`;
      const passwordHash = bcrypt.hashSync(input.password, 10);

      const [inserted] = await db
        .insert(users)
        .values({
          id: newId,
          email: normalizedEmail,
          name: input.name.trim(),
          role: "administrator",
          passwordHash,
        })
        .returning();

      await this.createAuditEntry({
        entityType: "user",
        entityId: inserted.id,
        action: "first_administrator_bootstrapped",
        userId: inserted.id,
        userRole: "administrator",
        ipAddress: "server-bootstrap",
        afterState: { email: inserted.email, role: "administrator" },
      });

      return {
        id: inserted.id,
        email: inserted.email,
        name: inserted.name,
        role: "administrator",
        createdAt: inserted.createdAt,
      };
    } catch (err) {
      wrapDbError(err, "bootstrapFirstAdministrator");
    }
  },

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    try {
      const normalized = email.toLowerCase().trim();
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.email, normalized))
        .limit(1);
      if (!rows[0]) return null;
      const u = rows[0];

      const empRows = await db
        .select({ id: employees.id, departmentId: employees.departmentId })
        .from(employees)
        .where(eq(employees.userId, u.id))
        .limit(1);

      return {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role as UserRole,
        passwordHash: u.passwordHash,
        employeeId: empRows[0]?.id ?? null,
        departmentId: empRows[0]?.departmentId ?? null,
        createdAt: u.createdAt,
      };
    } catch (err) {
      wrapDbError(err, "getUserByEmail");
    }
  },

  async getUserById(id: string): Promise<UserRecord | null> {
    try {
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.id, id))
        .limit(1);
      if (!rows[0]) return null;
      const u = rows[0];

      const empRows = await db
        .select({ id: employees.id, departmentId: employees.departmentId })
        .from(employees)
        .where(eq(employees.userId, u.id))
        .limit(1);

      return {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role as UserRole,
        passwordHash: u.passwordHash,
        employeeId: empRows[0]?.id ?? null,
        departmentId: empRows[0]?.departmentId ?? null,
        createdAt: u.createdAt,
      };
    } catch (err) {
      wrapDbError(err, "getUserById");
    }
  },

  async createUser(input: {
    email: string;
    name: string;
    password: string;
    role: UserRole;
    employeeId?: string | null;
    departmentId?: string | null;
  }): Promise<Omit<UserRecord, "passwordHash">> {
    try {
      const normalizedEmail = input.email.toLowerCase().trim();
      const existing = await this.getUserByEmail(normalizedEmail);
      if (existing) {
        throw new Error("An account with this email address already exists.");
      }

      const newId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const passwordHash = bcrypt.hashSync(input.password, 10);

      const [inserted] = await db
        .insert(users)
        .values({
          id: newId,
          email: normalizedEmail,
          name: input.name.trim(),
          role: input.role,
          passwordHash,
        })
        .returning();

      if (input.employeeId) {
        await db
          .update(employees)
          .set({ userId: inserted.id })
          .where(or(eq(employees.id, input.employeeId), eq(employees.employeeId, input.employeeId)));
      }

      return {
        id: inserted.id,
        email: inserted.email,
        name: inserted.name,
        role: inserted.role as UserRole,
        employeeId: input.employeeId ?? null,
        departmentId: input.departmentId ?? null,
        createdAt: inserted.createdAt,
      };
    } catch (err) {
      wrapDbError(err, "createUser");
    }
  },

  async authenticateUser(
    email: string,
    password: string
  ): Promise<Omit<UserRecord, "passwordHash"> | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;

    const isValid = bcrypt.compareSync(password, user.passwordHash);
    if (!isValid) return null;

    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  },

  async provisionStaffUser(input: {
    employeeId: string;
    email: string;
    name: string;
    role: "employee" | "supervisor";
    tempPassword?: string;
    password?: string;
    adminUserId: string;
  }): Promise<Omit<UserRecord, "passwordHash">> {
    try {
      const emp = await this.getEmployeeById(input.employeeId);
      if (!emp) {
        throw new Error(`Employee record '${input.employeeId}' not found in company directory.`);
      }

      const rawPassword = input.tempPassword || input.password;
      if (!rawPassword) {
        throw new Error("Password or temporary password is required.");
      }

      const safeUser = await this.createUser({
        email: input.email,
        name: input.name,
        password: rawPassword,
        role: input.role,
        employeeId: emp.id,
        departmentId: emp.departmentId,
      });

      await this.createAuditEntry({
        entityType: "user",
        entityId: safeUser.id,
        action: "staff_account_provisioned",
        userId: input.adminUserId,
        userRole: "administrator",
        ipAddress: "server-internal",
        afterState: {
          email: safeUser.email,
          role: safeUser.role,
          employeeId: emp.id,
        },
      });

      return safeUser;
    } catch (err) {
      wrapDbError(err, "provisionStaffUser");
    }
  },

  // === TICKETS ===
  routeCategoryToDepartment(category: string): string {
    const cat = category.toLowerCase();
    if (cat.includes("damage") || cat.includes("quality") || cat.includes("defect") || cat.includes("packaging")) {
      return "dept_pkq";
    }
    if (cat.includes("late") || cat.includes("delivery") || cat.includes("shipping") || cat.includes("carrier")) {
      return "dept_shl";
    }
    if (cat.includes("missing") || cat.includes("inventory") || cat.includes("wrong item")) {
      return "dept_inw";
    }
    if (cat.includes("billing") || cat.includes("charge") || cat.includes("refund") || cat.includes("payment")) {
      return "dept_fnp";
    }
    if (cat.includes("order") || cat.includes("cancel") || cat.includes("replace")) {
      return "dept_som";
    }
    return "dept_csm";
  },

  async createTicket(
    input: CreateTicketInput
  ): Promise<{ ticket: TicketRecord; isExisting: boolean }> {
    try {
      // 1. Idempotency check
      if (input.idempotencyKey) {
        const existingRows = await db
          .select()
          .from(tickets)
          .where(eq(tickets.idempotencyKey, input.idempotencyKey))
          .limit(1);
        if (existingRows[0]) {
          return { ticket: mapTicketRow(existingRows[0]), isExisting: true };
        }
      }

      // 2. Ensure canonical customer user row exists to satisfy FK
      let customerId = input.customerId;
      if (customerId) {
        const u = await this.getUserById(customerId);
        if (!u) customerId = undefined;
      }

      if (!customerId) {
        const existingByEmail = await this.getUserByEmail(input.customerEmail);
        if (existingByEmail) {
          customerId = existingByEmail.id;
        } else {
          // Create non-loginable guest customer record so FK holds; customer can register later
          const randomSecret = `guest_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          const guestUser = await this.createUser({
            email: input.customerEmail,
            name: input.customerName,
            password: randomSecret,
            role: "customer",
          });
          customerId = guestUser.id;
        }
      }

      const assignedDeptId = this.routeCategoryToDepartment(input.category);
      const countRes = await db.select({ count: sql<number>`count(*)::int` }).from(tickets);
      const seqNum = (countRes[0]?.count ?? 0) + 1;
      const ticketNumber = `TKT-2026-${(1000 + seqNum).toString()}`;
      const newId = `tkt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const [inserted] = await db
        .insert(tickets)
        .values({
          id: newId,
          ticketNumber,
          title: input.title,
          description: input.description,
          customerId,
          customerEmail: input.customerEmail.toLowerCase().trim(),
          customerName: input.customerName,
          orderNumber: input.orderNumber,
          category: input.category,
          priority: input.priority,
          status: "submitted",
          assignedDepartmentId: assignedDeptId,
          aiConfidenceScore: 88,
          aiSummary: `Complaint triaged for ${assignedDeptId} via ${input.intakeChannel || "written"} intake.`,
          desiredResolution: input.desiredResolution || null,
          idempotencyKey: input.idempotencyKey || null,
          confirmationEmailStatus: "pending",
          investigationStatus: "not_started",
          isConfidential: false,
          resolutionStatus: "unresolved",
        })
        .returning();

      await this.createTicketEvent({
        ticketId: inserted.id,
        eventType: "created",
        actorType: "customer",
        actorId: customerId,
        actorName: input.customerName,
        title: `Complaint submitted via ${input.intakeChannel === "voice" ? "Voice Assistant" : "Written Portal"}`,
        detail: `Ticket ${ticketNumber} created for Order #${input.orderNumber}.`,
        isCustomerVisible: true,
        metadata: { intakeChannel: input.intakeChannel || "written" },
      });

      const dept = await this.getDepartmentById(assignedDeptId);
      await this.createTicketEvent({
        ticketId: inserted.id,
        eventType: "triage_completed",
        actorType: "ai_teammate",
        actorId: "ai_resolvemate",
        actorName: "ResolveMate AI",
        title: "Initial triage completed",
        detail: `Assigned to ${dept?.name || assignedDeptId} based on issue category '${input.category}'.`,
        isCustomerVisible: true,
        metadata: { departmentId: assignedDeptId },
      });

      await this.createAuditEntry({
        entityType: "ticket",
        entityId: inserted.id,
        action: "ticket_created",
        userId: customerId,
        userRole: "customer",
        ipAddress: "intake-endpoint",
        afterState: { ticketNumber, status: "submitted", departmentId: assignedDeptId },
      });

      return { ticket: mapTicketRow(inserted), isExisting: false };
    } catch (err) {
      wrapDbError(err, "createTicket");
    }
  },

  async updateTicketEmailStatus(
    ticketId: string,
    status: "sent" | "failed" | "unconfigured",
    emailId: string | null,
    errorDetail?: string
  ) {
    try {
      const [updated] = await db
        .update(tickets)
        .set({
          confirmationEmailStatus: status,
          confirmationEmailId: emailId,
          updatedAt: new Date(),
        })
        .where(eq(tickets.id, ticketId))
        .returning();

      if (updated) {
        await this.createTicketEvent({
          ticketId,
          eventType: "customer_notified",
          actorType: "system",
          actorId: "email_dispatcher",
          actorName: "Notification Service",
          title:
            status === "sent"
              ? "Confirmation email sent"
              : status === "unconfigured"
              ? "Confirmation email skipped (Resend not configured)"
              : "Confirmation email delivery failed",
          detail:
            status === "sent"
              ? `Dispatched to ${updated.customerEmail} (Email ID: ${emailId})`
              : errorDetail || "Email provider unavailable.",
          isCustomerVisible: false,
          metadata: { status, emailId },
        });
      }
    } catch (err) {
      wrapDbError(err, "updateTicketEmailStatus");
    }
  },

  async getTickets(
    role: UserRole,
    userEmail?: string,
    userId?: string
  ): Promise<TicketRecord[]> {
    try {
      if (role === "customer") {
        if (!userEmail && !userId) return [];
        const cond =
          userEmail && userId
            ? or(
                eq(tickets.customerId, userId),
                eq(tickets.customerEmail, userEmail.toLowerCase())
              )
            : userEmail
            ? eq(tickets.customerEmail, userEmail.toLowerCase())
            : eq(tickets.customerId, userId!);

        const rows = await db
          .select()
          .from(tickets)
          .where(cond)
          .orderBy(desc(tickets.createdAt));
        return rows.map(mapTicketRow);
      }

      const rows = await db
        .select()
        .from(tickets)
        .orderBy(desc(tickets.createdAt));
      return rows.map(mapTicketRow);
    } catch (err) {
      wrapDbError(err, "getTickets");
    }
  },

  async getTicketDetails(
    ticketIdOrNumber: string,
    role: UserRole,
    userEmail?: string,
    userId?: string
  ) {
    try {
      const rows = await db
        .select()
        .from(tickets)
        .where(
          or(
            eq(tickets.id, ticketIdOrNumber),
            eq(tickets.ticketNumber, ticketIdOrNumber)
          )
        )
        .limit(1);

      const ticket = rows[0] ? mapTicketRow(rows[0]) : null;
      if (!ticket) {
        return {
          ticket: null,
          events: [],
          department: null,
          tasks: [],
          responses: [],
          actions: [],
          approvals: [],
          authorized: true,
        };
      }

      if (role === "customer") {
        const ownsById = Boolean(userId && ticket.customerId === userId);
        const ownsByEmail = Boolean(
          userEmail &&
            ticket.customerEmail.toLowerCase() === userEmail.toLowerCase()
        );
        if (!ownsById && !ownsByEmail) {
          return {
            ticket: null,
            events: [],
            department: null,
            tasks: [],
            responses: [],
            actions: [],
            approvals: [],
            authorized: false,
          };
        }
      }

      const events = await this.getTicketEvents(ticket.id, role);
      const dept = ticket.assignedDepartmentId
        ? await this.getDepartmentById(ticket.assignedDepartmentId)
        : null;
      const ticketTasks = role === "customer" ? [] : await this.getTasksForTicket(ticket.id);
      const ticketResponses = role === "customer" ? [] : await this.getResponsesForTicket(ticket.id);
      const ticketActions = await this.getActionsForTicket(ticket.id);
      const ticketApprovals = role === "customer" ? [] : await this.getApprovalsForTicket(ticket.id);

      const safeTicket =
        role === "customer"
          ? {
              id: ticket.id,
              ticketNumber: ticket.ticketNumber,
              title: ticket.title,
              description: ticket.description,
              customerEmail: ticket.customerEmail,
              customerName: ticket.customerName,
              orderNumber: ticket.orderNumber,
              category: ticket.category,
              priority: ticket.priority,
              status: ticket.status,
              resolutionStatus: ticket.resolutionStatus,
              resolutionOutcome: ticket.resolutionOutcome,
              resolvedAt: ticket.resolvedAt,
              assignedDepartmentId: ticket.assignedDepartmentId,
              desiredResolution: ticket.desiredResolution,
              confirmationEmailStatus: ticket.confirmationEmailStatus,
              confirmationEmailId: ticket.confirmationEmailId,
              createdAt: ticket.createdAt,
              updatedAt: ticket.updatedAt,
            }
          : ticket;

      const safeActions =
        role === "customer"
          ? ticketActions
              .filter((a) => a.status === "executed" || a.status === "approved")
              .map((a) => ({
                id: a.id,
                actionType: a.actionType,
                description: a.description,
                amount: a.amount,
                currency: a.currency,
                status: a.status,
                verificationStatus: a.verificationStatus,
                providerReference: a.providerReference,
              }))
          : ticketActions;

      return {
        ticket: safeTicket,
        events,
        department: dept,
        tasks: ticketTasks,
        responses: ticketResponses,
        actions: safeActions,
        approvals: ticketApprovals,
        authorized: true,
      };
    } catch (err) {
      wrapDbError(err, "getTicketDetails");
    }
  },

  // === TASKS ===
  async createTask(
    taskData: Omit<
      TaskRecord,
      "completedAt" | "createdAt" | "emailNotificationStatus" | "emailNotificationId"
    > & {
      emailNotificationStatus?: "sent" | "failed" | "unconfigured" | "pending";
      emailNotificationId?: string | null;
    }
  ): Promise<TaskRecord> {
    try {
      const [inserted] = await db
        .insert(tasks)
        .values({
          id: taskData.id,
          ticketId: taskData.ticketId,
          departmentId: taskData.departmentId,
          assignedEmployeeId: taskData.assignedEmployeeId || null,
          title: taskData.title,
          instructions: taskData.instructions,
          taskType: taskData.taskType,
          status: taskData.status,
          priority: taskData.priority,
          dependencies: taskData.dependencies,
          deadlineSlaHours: taskData.deadlineSlaHours,
          emailNotificationStatus: taskData.emailNotificationStatus || "pending",
          emailNotificationId: taskData.emailNotificationId || null,
          dueAt: taskData.dueAt,
        })
        .returning();

      await db
        .update(tickets)
        .set({
          status: "investigating",
          investigationStatus: "in_investigation",
          assignedEmployeeId: taskData.assignedEmployeeId || null,
          updatedAt: new Date(),
        })
        .where(eq(tickets.id, taskData.ticketId));

      await this.createTicketEvent({
        ticketId: taskData.ticketId,
        eventType: "task_dispatched",
        actorType: "ai_teammate",
        actorId: "ai_resolvemate",
        actorName: "ResolveMate AI",
        title: "Investigation task dispatched",
        detail: `Internal task '${taskData.title}' assigned to department ${taskData.departmentId}.`,
        isCustomerVisible: false,
        metadata: { taskId: inserted.id, employeeId: taskData.assignedEmployeeId },
      });

      await this.createTicketEvent({
        ticketId: taskData.ticketId,
        eventType: "status_changed",
        actorType: "system",
        actorId: "workflow_engine",
        actorName: "Resolution Engine",
        title: "Investigation underway",
        detail: "A specialist department is investigating your complaint.",
        isCustomerVisible: true,
        metadata: { status: "investigating" },
      });

      return mapTaskRow(inserted);
    } catch (err) {
      wrapDbError(err, "createTask");
    }
  },

  async getTasksForTicket(ticketId: string): Promise<TaskRecord[]> {
    try {
      const rows = await db
        .select()
        .from(tasks)
        .where(eq(tasks.ticketId, ticketId))
        .orderBy(asc(tasks.createdAt));
      return rows.map(mapTaskRow);
    } catch (err) {
      wrapDbError(err, "getTasksForTicket");
    }
  },

  async getAllTasks(): Promise<TaskRecord[]> {
    try {
      const rows = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
      return rows.map(mapTaskRow);
    } catch (err) {
      wrapDbError(err, "getAllTasks");
    }
  },

  async getTaskById(taskId: string): Promise<TaskRecord | null> {
    try {
      const rows = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
      return rows[0] ? mapTaskRow(rows[0]) : null;
    } catch (err) {
      wrapDbError(err, "getTaskById");
    }
  },

  async updateTaskStatus(
    taskId: string,
    status: TaskRecord["status"],
    emailStatus?: TaskRecord["emailNotificationStatus"],
    emailId?: string | null
  ): Promise<TaskRecord | null> {
    try {
      const updates: Partial<typeof tasks.$inferInsert> = { status };
      if (status === "completed") updates.completedAt = new Date();
      if (emailStatus) updates.emailNotificationStatus = emailStatus;
      if (emailId !== undefined) updates.emailNotificationId = emailId;

      const [updated] = await db
        .update(tasks)
        .set(updates)
        .where(eq(tasks.id, taskId))
        .returning();

      return updated ? mapTaskRow(updated) : null;
    } catch (err) {
      wrapDbError(err, "updateTaskStatus");
    }
  },

  // === INVESTIGATION RESPONSES ===
  async createInvestigationResponse(
    data: Omit<InvestigationResponseRecord, "id" | "createdAt">
  ): Promise<{ response: InvestigationResponseRecord; isExisting: boolean }> {
    try {
      if (data.responseId) {
        const existingRows = await db
          .select()
          .from(investigationResponses)
          .where(eq(investigationResponses.responseId, data.responseId))
          .limit(1);
        if (existingRows[0]) {
          return { response: mapResponseRow(existingRows[0]), isExisting: true };
        }
      }

      const newId = `resp_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const [inserted] = await db
        .insert(investigationResponses)
        .values({
          id: newId,
          taskId: data.taskId,
          ticketId: data.ticketId,
          employeeId: data.employeeId,
          responseId: data.responseId || null,
          findingSummary: data.findingSummary,
          rootCauseCategory: data.rootCauseCategory,
          faultAttribution: data.faultAttribution,
          recommendedAction: data.recommendedAction,
          requiresFollowup: data.requiresFollowup,
          nextDepartmentId: data.nextDepartmentId,
          rawFormPayload: data.rawFormPayload,
          evidenceAttachments: data.evidenceAttachments,
          isInternalOnly: data.isInternalOnly,
        })
        .returning();

      await this.updateTaskStatus(data.taskId, "completed");

      await this.createTicketEvent({
        ticketId: data.ticketId,
        eventType: "evidence_submitted",
        actorType: "employee",
        actorId: data.employeeId,
        actorName: "Internal Investigator",
        title: "Structured investigation findings received",
        detail: `Response ID: ${data.responseId}. Attribution: ${data.faultAttribution}.`,
        isCustomerVisible: false,
        metadata: { responseId: inserted.id, taskId: data.taskId },
      });

      await this.createAuditEntry({
        entityType: "investigation_response",
        entityId: inserted.id,
        action: "findings_ingested",
        userId: data.employeeId,
        userRole: "employee",
        ipAddress: "google-forms-webhook",
        afterState: { taskId: data.taskId, faultAttribution: data.faultAttribution },
      });

      return { response: mapResponseRow(inserted), isExisting: false };
    } catch (err) {
      wrapDbError(err, "createInvestigationResponse");
    }
  },

  async getResponsesForTicket(ticketId: string): Promise<InvestigationResponseRecord[]> {
    try {
      const rows = await db
        .select()
        .from(investigationResponses)
        .where(eq(investigationResponses.ticketId, ticketId))
        .orderBy(asc(investigationResponses.createdAt));
      return rows.map(mapResponseRow);
    } catch (err) {
      wrapDbError(err, "getResponsesForTicket");
    }
  },

  async getAllResponses(): Promise<InvestigationResponseRecord[]> {
    try {
      const rows = await db
        .select()
        .from(investigationResponses)
        .orderBy(desc(investigationResponses.createdAt));
      return rows.map(mapResponseRow);
    } catch (err) {
      wrapDbError(err, "getAllResponses");
    }
  },

  async updateTicketInvestigation(
    ticketId: string,
    plan: any,
    invStatus: TicketRecord["investigationStatus"],
    escalationReason?: string | null,
    supervisorId?: string | null
  ) {
    try {
      const updates: Partial<typeof tickets.$inferInsert> = {
        investigationPlan: plan,
        investigationStatus: invStatus,
        updatedAt: new Date(),
      };
      if (escalationReason !== undefined) updates.escalationReason = escalationReason;
      if (supervisorId !== undefined) updates.escalatedSupervisorId = supervisorId;
      if (invStatus === "escalated_to_supervisor") updates.status = "action_pending";

      await db.update(tickets).set(updates).where(eq(tickets.id, ticketId));

      await this.createTicketEvent({
        ticketId,
        eventType: "investigation_updated",
        actorType: "ai_teammate",
        actorId: "ai_resolvemate",
        actorName: "ResolveMate AI",
        title: `Investigation status: ${invStatus.replace(/_/g, " ")}`,
        detail: escalationReason || "Investigation plan updated.",
        isCustomerVisible: false,
        metadata: {
          investigationStatus: invStatus,
          generationSource: plan?.generationSource,
          aiModel: plan?.aiModel,
        },
      });
    } catch (err) {
      wrapDbError(err, "updateTicketInvestigation");
    }
  },

  // === ACTIONS ===
  async createAction(input: {
    ticketId: string;
    actionType: ActionRecord["actionType"];
    description: string;
    amount: number;
    currency?: string;
    requiresApproval: boolean;
    idempotencyKey?: string;
    executionPayload?: Record<string, any>;
    actorId: string;
    actorRole: UserRole;
  }): Promise<{ action: ActionRecord; isExisting: boolean }> {
    try {
      if (input.idempotencyKey) {
        const existingRows = await db
          .select()
          .from(actions)
          .where(eq(actions.idempotencyKey, input.idempotencyKey))
          .limit(1);
        if (existingRows[0]) {
          return { action: mapActionRow(existingRows[0]), isExisting: true };
        }
      }

      const newId = `act_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const status: ActionRecord["status"] = input.requiresApproval
        ? "pending_approval"
        : "approved";

      const [inserted] = await db
        .insert(actions)
        .values({
          id: newId,
          ticketId: input.ticketId,
          actionType: input.actionType,
          description: input.description,
          amount: input.amount,
          currency: input.currency || "USD",
          status,
          idempotencyKey: input.idempotencyKey || null,
          verificationStatus: "unverified",
          verificationDetails: {},
          executionPayload: input.executionPayload || {},
        })
        .returning();

      await db
        .update(tickets)
        .set({
          status: input.requiresApproval ? "action_pending" : "action_approved",
          resolutionStatus: input.requiresApproval ? "action_pending" : "action_approved",
          updatedAt: new Date(),
        })
        .where(eq(tickets.id, input.ticketId));

      await this.createTicketEvent({
        ticketId: input.ticketId,
        eventType: "action_recommended",
        actorType: "ai_teammate",
        actorId: input.actorId,
        actorName: "ResolveMate Operations",
        title: `Action proposed: ${input.actionType.replace(/_/g, " ")}`,
        detail: input.requiresApproval
          ? `${input.description}. Routed for mandatory supervisor sign-off.`
          : `${input.description}. Approved within frontline policy limit.`,
        isCustomerVisible: false,
        metadata: { actionId: inserted.id, amount: input.amount, status },
      });

      await this.createAuditEntry({
        entityType: "action",
        entityId: inserted.id,
        action: "action_proposed",
        userId: input.actorId,
        userRole: input.actorRole,
        ipAddress: "action-engine",
        afterState: { status, amount: input.amount, actionType: input.actionType },
      });

      return { action: mapActionRow(inserted), isExisting: false };
    } catch (err) {
      wrapDbError(err, "createAction");
    }
  },

  async getActionById(actionId: string): Promise<ActionRecord | null> {
    try {
      const rows = await db.select().from(actions).where(eq(actions.id, actionId)).limit(1);
      return rows[0] ? mapActionRow(rows[0]) : null;
    } catch (err) {
      wrapDbError(err, "getActionById");
    }
  },

  async getActionsForTicket(ticketId: string): Promise<ActionRecord[]> {
    try {
      const rows = await db
        .select()
        .from(actions)
        .where(eq(actions.ticketId, ticketId))
        .orderBy(asc(actions.createdAt));
      return rows.map(mapActionRow);
    } catch (err) {
      wrapDbError(err, "getActionsForTicket");
    }
  },

  async getAllActions(): Promise<ActionRecord[]> {
    try {
      const rows = await db.select().from(actions).orderBy(desc(actions.createdAt));
      return rows.map(mapActionRow);
    } catch (err) {
      wrapDbError(err, "getAllActions");
    }
  },

  async updateActionStatus(
    actionId: string,
    status: ActionRecord["status"],
    actorId: string,
    actorRole: UserRole
  ): Promise<ActionRecord | null> {
    try {
      const existing = await this.getActionById(actionId);
      if (!existing) return null;

      const [updated] = await db
        .update(actions)
        .set({ status })
        .where(eq(actions.id, actionId))
        .returning();

      await this.createAuditEntry({
        entityType: "action",
        entityId: actionId,
        action: `action_status_${status}`,
        userId: actorId,
        userRole: actorRole,
        ipAddress: "action-engine",
        beforeState: { status: existing.status },
        afterState: { status },
      });

      return updated ? mapActionRow(updated) : null;
    } catch (err) {
      wrapDbError(err, "updateActionStatus");
    }
  },

  async executeAction(
    actionId: string,
    providerReference: string | null,
    executionDetails: Record<string, any>,
    actorId: string,
    actorRole: UserRole
  ): Promise<ActionRecord | null> {
    try {
      const existing = await this.getActionById(actionId);
      if (!existing) return null;

      const [updated] = await db
        .update(actions)
        .set({
          status: "executed",
          providerReference,
          executedBy: actorId,
          executionPayload: { ...existing.executionPayload, ...executionDetails },
          executedAt: new Date(),
        })
        .where(eq(actions.id, actionId))
        .returning();

      await db
        .update(tickets)
        .set({
          status: "verifying",
          resolutionStatus: "action_executed",
          updatedAt: new Date(),
        })
        .where(eq(tickets.id, existing.ticketId));

      await this.createTicketEvent({
        ticketId: existing.ticketId,
        eventType: "action_executed",
        actorType: "system",
        actorId,
        actorName: "Remediation Engine",
        title: `Remediation recorded: ${existing.actionType.replace(/_/g, " ")}`,
        detail: `${existing.description} (Reference: ${providerReference || "Manual Record"})`,
        isCustomerVisible: true,
        metadata: { actionId, providerReference, outcomeStatus: executionDetails.outcomeStatus },
      });

      await this.createAuditEntry({
        entityType: "action",
        entityId: actionId,
        action: "action_executed",
        userId: actorId,
        userRole: actorRole,
        ipAddress: "action-engine",
        afterState: { status: "executed", providerReference },
      });

      return updated ? mapActionRow(updated) : null;
    } catch (err) {
      wrapDbError(err, "executeAction");
    }
  },

  async verifyAction(
    actionId: string,
    verificationStatus: ActionRecord["verificationStatus"],
    details: Record<string, any>,
    actorId: string,
    actorRole: UserRole
  ): Promise<ActionRecord | null> {
    try {
      const existing = await this.getActionById(actionId);
      if (!existing) return null;

      const [updated] = await db
        .update(actions)
        .set({
          verificationStatus,
          verificationDetails: details,
        })
        .where(eq(actions.id, actionId))
        .returning();

      if (verificationStatus === "verified") {
        await db
          .update(tickets)
          .set({ resolutionStatus: "verified", updatedAt: new Date() })
          .where(eq(tickets.id, existing.ticketId));
      }

      await this.createTicketEvent({
        ticketId: existing.ticketId,
        eventType: "action_verified",
        actorType: "system",
        actorId,
        actorName: "Verification Gate",
        title: `Outcome verification: ${verificationStatus}`,
        detail: details.summary || "Action verification check completed.",
        isCustomerVisible: verificationStatus === "verified",
        metadata: { actionId, verificationStatus },
      });

      await this.createAuditEntry({
        entityType: "action",
        entityId: actionId,
        action: `action_verification_${verificationStatus}`,
        userId: actorId,
        userRole: actorRole,
        ipAddress: "verification-engine",
        afterState: { verificationStatus },
      });

      return updated ? mapActionRow(updated) : null;
    } catch (err) {
      wrapDbError(err, "verifyAction");
    }
  },

  async cancelAction(
    actionId: string,
    actorId: string,
    actorRole: UserRole
  ): Promise<ActionRecord | null> {
    try {
      const existing = await this.getActionById(actionId);
      if (!existing) return null;

      const [updated] = await db
        .update(actions)
        .set({
          status: "cancelled",
          cancelledAt: new Date(),
          cancelledBy: actorId,
        })
        .where(eq(actions.id, actionId))
        .returning();

      await this.createAuditEntry({
        entityType: "action",
        entityId: actionId,
        action: "action_cancelled",
        userId: actorId,
        userRole: actorRole,
        ipAddress: "action-engine",
        beforeState: { status: existing.status },
        afterState: { status: "cancelled" },
      });

      return updated ? mapActionRow(updated) : null;
    } catch (err) {
      wrapDbError(err, "cancelAction");
    }
  },

  // === APPROVALS ===
  async createApproval(input: {
    ticketId: string;
    actionId: string;
    requestedByEmployeeId?: string | null;
    supervisorId?: string | null;
    reason: string;
  }): Promise<ApprovalRecord> {
    try {
      const newId = `appr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const validReqEmp = input.requestedByEmployeeId
        ? await this.getEmployeeById(input.requestedByEmployeeId)
        : null;
      const validSupEmp = input.supervisorId
        ? await this.getEmployeeById(input.supervisorId)
        : await this.getEmployeeById("emp_pkq_001");

      const [inserted] = await db
        .insert(approvals)
        .values({
          id: newId,
          ticketId: input.ticketId,
          actionId: input.actionId,
          requestedByEmployeeId: validReqEmp?.id || null,
          supervisorId: validSupEmp?.id || null,
          status: "pending",
          reason: input.reason,
        })
        .returning();

      await this.createTicketEvent({
        ticketId: input.ticketId,
        eventType: "approval_requested",
        actorType: "system",
        actorId: "governance_engine",
        actorName: "Policy Enforcement",
        title: "Supervisor approval requested",
        detail: input.reason,
        isCustomerVisible: false,
        metadata: { approvalId: inserted.id, actionId: input.actionId },
      });

      return mapApprovalRow(inserted);
    } catch (err) {
      wrapDbError(err, "createApproval");
    }
  },

  async getApprovalById(approvalId: string): Promise<ApprovalRecord | null> {
    try {
      const rows = await db
        .select()
        .from(approvals)
        .where(eq(approvals.id, approvalId))
        .limit(1);
      return rows[0] ? mapApprovalRow(rows[0]) : null;
    } catch (err) {
      wrapDbError(err, "getApprovalById");
    }
  },

  async getApprovalsForTicket(ticketId: string): Promise<ApprovalRecord[]> {
    try {
      const rows = await db
        .select()
        .from(approvals)
        .where(eq(approvals.ticketId, ticketId))
        .orderBy(asc(approvals.createdAt));
      return rows.map(mapApprovalRow);
    } catch (err) {
      wrapDbError(err, "getApprovalsForTicket");
    }
  },

  async getPendingApprovals(): Promise<
    (ApprovalRecord & { action: ActionRecord; ticket: TicketRecord })[]
  > {
    try {
      const pendingRows = await db
        .select()
        .from(approvals)
        .where(eq(approvals.status, "pending"))
        .orderBy(asc(approvals.createdAt));

      const results: (ApprovalRecord & { action: ActionRecord; ticket: TicketRecord })[] = [];
      for (const row of pendingRows) {
        const appr = mapApprovalRow(row);
        const act = await this.getActionById(appr.actionId);
        const tktRows = await db
          .select()
          .from(tickets)
          .where(eq(tickets.id, appr.ticketId))
          .limit(1);
        if (act && tktRows[0]) {
          results.push({ ...appr, action: act, ticket: mapTicketRow(tktRows[0]) });
        }
      }
      return results;
    } catch (err) {
      wrapDbError(err, "getPendingApprovals");
    }
  },

  async decideApproval(
    approvalId: string,
    decision: "approved" | "rejected" | "info_requested",
    supervisorId: string,
    supervisorRole: UserRole,
    notes?: string
  ): Promise<ApprovalRecord | null> {
    try {
      const existing = await this.getApprovalById(approvalId);
      if (!existing) return null;

      const [updated] = await db
        .update(approvals)
        .set({
          status: decision,
          supervisorNotes: notes || null,
          decidedAt: new Date(),
        })
        .where(eq(approvals.id, approvalId))
        .returning();

      if (decision === "approved") {
        await this.updateActionStatus(existing.actionId, "approved", supervisorId, supervisorRole);
        await db
          .update(tickets)
          .set({
            status: "action_approved",
            resolutionStatus: "action_approved",
            updatedAt: new Date(),
          })
          .where(eq(tickets.id, existing.ticketId));
      } else if (decision === "rejected") {
        await this.updateActionStatus(existing.actionId, "rejected", supervisorId, supervisorRole);
        await db
          .update(tickets)
          .set({
            status: "investigating",
            resolutionStatus: "unresolved",
            updatedAt: new Date(),
          })
          .where(eq(tickets.id, existing.ticketId));
      }

      await this.createTicketEvent({
        ticketId: existing.ticketId,
        eventType: decision === "approved" ? "approval_granted" : "approval_rejected",
        actorType: "supervisor",
        actorId: supervisorId,
        actorName: "Enterprise Supervisor",
        title: `Supervisor decision: ${decision.toUpperCase()}`,
        detail: notes || `Action ${existing.actionId} ${decision}.`,
        isCustomerVisible: false,
        metadata: { approvalId, actionId: existing.actionId, decision },
      });

      await this.createAuditEntry({
        entityType: "approval",
        entityId: approvalId,
        action: `supervisor_${decision}`,
        userId: supervisorId,
        userRole: supervisorRole,
        ipAddress: "supervisor-deck",
        afterState: { decision, notes },
      });

      return updated ? mapApprovalRow(updated) : null;
    } catch (err) {
      wrapDbError(err, "decideApproval");
    }
  },

  // === TICKET EVENTS & AUDIT ===
  async createTicketEvent(
    event: Omit<TicketEventRecord, "id" | "createdAt">
  ): Promise<TicketEventRecord> {
    try {
      const newId = `evt_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const [inserted] = await db
        .insert(ticketEvents)
        .values({
          id: newId,
          ticketId: event.ticketId,
          eventType: event.eventType,
          actorType: event.actorType,
          actorId: event.actorId,
          actorName: event.actorName,
          title: event.title,
          detail: event.detail,
          isCustomerVisible: event.isCustomerVisible,
          metadata: event.metadata || {},
        })
        .returning();
      return mapEventRow(inserted);
    } catch (err) {
      wrapDbError(err, "createTicketEvent");
    }
  },

  async getTicketEvents(ticketId: string, role: UserRole): Promise<TicketEventRecord[]> {
    try {
      const rows =
        role === "customer"
          ? await db
              .select()
              .from(ticketEvents)
              .where(and(eq(ticketEvents.ticketId, ticketId), eq(ticketEvents.isCustomerVisible, true)))
              .orderBy(asc(ticketEvents.createdAt))
          : await db
              .select()
              .from(ticketEvents)
              .where(eq(ticketEvents.ticketId, ticketId))
              .orderBy(asc(ticketEvents.createdAt));

      return rows.map(mapEventRow);
    } catch (err) {
      wrapDbError(err, "getTicketEvents");
    }
  },

  async createAuditEntry(
    entry: Omit<AuditRecord, "id" | "createdAt">
  ): Promise<AuditRecord> {
    try {
      const newId = `audit_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const [inserted] = await db
        .insert(auditHistory)
        .values({
          id: newId,
          entityType: entry.entityType,
          entityId: entry.entityId,
          action: entry.action,
          userId: entry.userId,
          userRole: entry.userRole,
          ipAddress: entry.ipAddress,
          beforeState: entry.beforeState ?? null,
          afterState: entry.afterState ?? null,
        })
        .returning();
      return mapAuditRow(inserted);
    } catch (err) {
      wrapDbError(err, "createAuditEntry");
    }
  },

  async getAuditHistory(entityType?: string, entityId?: string): Promise<AuditRecord[]> {
    try {
      const conditions = [];
      if (entityType) conditions.push(eq(auditHistory.entityType, entityType));
      if (entityId) conditions.push(eq(auditHistory.entityId, entityId));

      const rows =
        conditions.length > 0
          ? await db
              .select()
              .from(auditHistory)
              .where(and(...conditions))
              .orderBy(asc(auditHistory.createdAt))
          : await db.select().from(auditHistory).orderBy(asc(auditHistory.createdAt));

      return rows.map(mapAuditRow);
    } catch (err) {
      wrapDbError(err, "getAuditHistory");
    }
  },

  // === RESOLUTION ===
  async resolveTicket(
    ticketId: string,
    resolutionOutcome: string,
    actorId: string,
    actorRole: UserRole
  ): Promise<TicketRecord | null> {
    try {
      const [updated] = await db
        .update(tickets)
        .set({
          status: "resolved",
          resolutionStatus: "resolved",
          resolutionOutcome,
          resolvedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(tickets.id, ticketId))
        .returning();

      if (!updated) return null;

      await this.createTicketEvent({
        ticketId,
        eventType: "ticket_resolved",
        actorType: actorRole === "supervisor" ? "supervisor" : "system",
        actorId,
        actorName: "ResolveMate Resolution Gate",
        title: "Complaint Verified & Resolved",
        detail: resolutionOutcome,
        isCustomerVisible: true,
        metadata: { resolvedAt: updated.resolvedAt },
      });

      await this.createAuditEntry({
        entityType: "ticket",
        entityId: ticketId,
        action: "ticket_resolved",
        userId: actorId,
        userRole: actorRole,
        ipAddress: "resolution-engine",
        afterState: { status: "resolved", resolutionOutcome },
      });

      return mapTicketRow(updated);
    } catch (err) {
      wrapDbError(err, "resolveTicket");
    }
  },
};
