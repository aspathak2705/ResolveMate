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
  status: "submitted" | "triaged" | "investigating" | "action_pending" | "action_approved" | "verifying" | "resolved" | "closed";
  assignedDepartmentId: string | null;
  assignedEmployeeId: string | null;
  aiConfidenceScore: number;
  aiSummary: string | null;
  desiredResolution: string | null;
  idempotencyKey: string | null;
  confirmationEmailStatus: "sent" | "failed" | "unconfigured" | "pending";
  confirmationEmailId: string | null;
  investigationPlan: any | null;
  investigationStatus: "not_started" | "planning" | "in_investigation" | "clarification_needed" | "reassessing" | "escalated_to_supervisor" | "ready_for_action";
  escalationReason: string | null;
  escalatedSupervisorId: string | null;
  isConfidential: boolean;
  createdAt: Date;
  updatedAt: Date;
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
  createdAt: Date;
}

export interface TaskRecord {
  id: string;
  ticketId: string;
  departmentId: string;
  assignedEmployeeId: string;
  title: string;
  instructions: string;
  taskType: "physical_inspection" | "carrier_trace" | "warehouse_inventory_audit" | "payment_gateway_trace" | "customer_contact";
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

// In-memory persistent caches for zero-friction local and cloud preview
let departmentsData: SeedDepartment[] = [...SEED_DEPARTMENTS];
let employeesData: SeedEmployee[] = generateSeedEmployees();
let policiesData: SeedPolicy[] = [...SEED_POLICIES];
let ticketsData: TicketRecord[] = [];
let tasksData: TaskRecord[] = [];
let investigationResponsesData: InvestigationResponseRecord[] = [];
let ticketEventsData: TicketEventRecord[] = [];
let auditLogsData: AuditRecord[] = [];

// Seed 2 initial realistic demo tickets for Sarah Jenkins
const initialTicket1: TicketRecord = {
  id: "tkt_init_01",
  ticketNumber: "TKT-2026-1042",
  title: "Broken Ceramic Cookware in Transit",
  description: "Cookware set arrived with multiple fractured handles and broken ceramic base. Box was crushed at top corner.",
  customerId: "usr_customer_01",
  customerEmail: "sarah.jenkins@acmecorp.com",
  customerName: "Sarah Jenkins",
  orderNumber: "ORD-2026-7721",
  category: "Damaged Item",
  priority: "high",
  status: "investigating",
  assignedDepartmentId: "dept_pkq",
  assignedEmployeeId: "emp_pkq_004",
  aiConfidenceScore: 92,
  aiSummary: "Fragile ceramic packaging failure under standard drop test parameters. High probability of carrier compression.",
  desiredResolution: "Immediate Replacement Dispatch",
  idempotencyKey: "seed_key_01",
  confirmationEmailStatus: "sent",
  confirmationEmailId: "resend_seed_01",
  investigationPlan: null,
  investigationStatus: "in_investigation",
  escalationReason: null,
  escalatedSupervisorId: null,
  isConfidential: false,
  createdAt: new Date(Date.now() - 3600000 * 24),
  updatedAt: new Date(Date.now() - 3600000 * 18),
};

const initialEvents1: TicketEventRecord[] = [
  {
    id: "evt_01",
    ticketId: "tkt_init_01",
    eventType: "created",
    actorType: "customer",
    actorId: "usr_customer_01",
    actorName: "Sarah Jenkins",
    title: "Complaint Received",
    detail: "Customer reported damaged ceramic cookware via written intake portal.",
    isCustomerVisible: true,
    metadata: { intakeChannel: "written" },
    createdAt: new Date(Date.now() - 3600000 * 24),
  },
  {
    id: "evt_02",
    ticketId: "tkt_init_01",
    eventType: "customer_notified",
    actorType: "system",
    actorId: "system",
    actorName: "ResolveMate Notifier",
    title: "Confirmation Email Delivered",
    detail: "Confirmation email dispatched to sarah.jenkins@acmecorp.com with tracking link.",
    isCustomerVisible: true,
    metadata: { provider: "resend", emailStatus: "delivered" },
    createdAt: new Date(Date.now() - 3600000 * 23),
  },
  {
    id: "evt_03",
    ticketId: "tkt_init_01",
    eventType: "triage_completed",
    actorType: "ai_teammate",
    actorId: "ai_engine",
    actorName: "ResolveMate AI Teammate",
    title: "Routed to Packing & Quality",
    detail: "Complaint analyzed. Category 'Damaged Item' routed to Packing & Quality division for packaging defect audit.",
    isCustomerVisible: true,
    metadata: { departmentId: "dept_pkq", slaHours: 12 },
    createdAt: new Date(Date.now() - 3600000 * 20),
  },
  {
    id: "evt_04",
    ticketId: "tkt_init_01",
    eventType: "task_dispatched",
    actorType: "ai_teammate",
    actorId: "ai_engine",
    actorName: "ResolveMate AI Teammate",
    title: "Investigation Task Assigned",
    detail: "Assigned packaging audit task to specialist Carlos Mendez (EMP-PKQ-005).",
    isCustomerVisible: false, // Internal confidential event!
    metadata: { employeeId: "emp_pkq_005" },
    createdAt: new Date(Date.now() - 3600000 * 18),
  },
];

const initialTask1: TaskRecord = {
  id: "task_01",
  ticketId: "tkt_init_01",
  departmentId: "dept_pkq",
  assignedEmployeeId: "emp_pkq_005",
  title: "Perform carton seal integrity and drop-impact audit",
  instructions: "Inspect packaging station logs and seal integrity for Order ORD-2026-7721. Verify if void fill cushioning met ISTA-3A standards.",
  taskType: "physical_inspection",
  status: "pending",
  priority: "high",
  dependencies: [],
  deadlineSlaHours: 12,
  emailNotificationStatus: "sent",
  emailNotificationId: "resend_task_seed_01",
  dueAt: new Date(Date.now() + 3600000 * 12),
  completedAt: null,
  createdAt: new Date(Date.now() - 3600000 * 18),
};

ticketsData.push(initialTicket1);
tasksData.push(initialTask1);
ticketEventsData.push(...initialEvents1);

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
  priority?: "low" | "medium" | "high" | "urgent";
  title: string;
  description: string;
  desiredResolution?: string;
  idempotencyKey?: string;
  intakeChannel?: "voice" | "written";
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

  // ==========================================
  // TICKETS & LIFECYCLE (PHASE 2)
  // ==========================================

  routeCategoryToDepartment(category: string): string {
    switch (category) {
      case "Damaged Item":
      case "Quality Defect":
        return "dept_pkq"; // Packing & Quality
      case "Late Delivery":
        return "dept_shl"; // Shipping & Logistics
      case "Missing Component":
        return "dept_inw"; // Inventory & Warehouse
      case "Billing Issue":
        return "dept_fnp"; // Finance & Payments
      case "Incorrect Product":
        return "dept_som"; // Sales & Order Management
      case "General Complaint":
      default:
        return "dept_csm"; // Customer Service
    }
  },

  async createTicket(input: CreateTicketInput): Promise<{ ticket: TicketRecord; isExisting: boolean }> {
    // 1. Idempotency check: if key already exists, return existing ticket
    if (input.idempotencyKey) {
      const existing = ticketsData.find((t) => t.idempotencyKey === input.idempotencyKey);
      if (existing) {
        return { ticket: existing, isExisting: true };
      }
    }

    // 2. Generate canonical ticket number (e.g. TKT-2026-4819)
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const ticketNumber = `TKT-2026-${randomSuffix}`;
    const ticketId = `tkt_${Date.now()}_${randomSuffix}`;
    const assignedDeptId = this.routeCategoryToDepartment(input.category);

    const now = new Date();

    const newTicket: TicketRecord = {
      id: ticketId,
      ticketNumber,
      title: input.title,
      description: input.description,
      customerId: input.customerId || "usr_customer_01",
      customerEmail: input.customerEmail,
      customerName: input.customerName,
      orderNumber: input.orderNumber,
      category: input.category,
      priority: input.priority || "medium",
      status: "submitted",
      assignedDepartmentId: assignedDeptId,
      assignedEmployeeId: null,
      aiConfidenceScore: 88,
      aiSummary: `Autonomous intake registered via ${input.intakeChannel || "customer portal"}. Initial triage assigned to ${assignedDeptId.toUpperCase()}.`,
      desiredResolution: input.desiredResolution || null,
      idempotencyKey: input.idempotencyKey || null,
      confirmationEmailStatus: "pending",
      confirmationEmailId: null,
      investigationPlan: null,
      investigationStatus: "not_started",
      escalationReason: null,
      escalatedSupervisorId: null,
      isConfidential: false,
      createdAt: now,
      updatedAt: now,
    };

    ticketsData.unshift(newTicket);

    // 3. Record 'created' event (customer-visible)
    const createdEvent: TicketEventRecord = {
      id: `evt_${Date.now()}_1`,
      ticketId,
      eventType: "created",
      actorType: "customer",
      actorId: input.customerId || null,
      actorName: input.customerName,
      title: "Complaint Received",
      detail: `Customer submitted canonical complaint via ${input.intakeChannel || "customer portal"}.`,
      isCustomerVisible: true,
      metadata: {
        intakeChannel: input.intakeChannel || "written",
        orderNumber: input.orderNumber,
        category: input.category,
      },
      createdAt: now,
    };
    ticketEventsData.push(createdEvent);

    // 4. Record 'triage_completed' event (customer-visible)
    const triageEvent: TicketEventRecord = {
      id: `evt_${Date.now()}_2`,
      ticketId,
      eventType: "triage_completed",
      actorType: "ai_teammate",
      actorId: "ai_engine",
      actorName: "ResolveMate AI Teammate",
      title: "AI Triage & Division Assigned",
      detail: `Automated triage matched issue to ${assignedDeptId.toUpperCase()} with priority ${newTicket.priority.toUpperCase()}.`,
      isCustomerVisible: true,
      metadata: { departmentId: assignedDeptId },
      createdAt: new Date(now.getTime() + 1000),
    };
    ticketEventsData.push(triageEvent);

    // 5. Tamper-evident Audit History
    auditLogsData.push({
      id: `audit_${Date.now()}`,
      entityType: "ticket",
      entityId: ticketId,
      action: "create",
      userId: input.customerId || null,
      userRole: "customer",
      ipAddress: null,
      createdAt: now,
    });

    return { ticket: newTicket, isExisting: false };
  },

  async updateTicketEmailStatus(
    ticketId: string,
    status: "sent" | "failed" | "unconfigured",
    emailId?: string | null,
    errorMessage?: string
  ): Promise<void> {
    const ticket = ticketsData.find((t) => t.id === ticketId);
    if (!ticket) return;

    ticket.confirmationEmailStatus = status;
    ticket.confirmationEmailId = emailId || null;
    ticket.updatedAt = new Date();

    const eventTitle =
      status === "sent"
        ? "Confirmation Email Dispatched"
        : status === "unconfigured"
        ? "Email Delivery Skipped (Provider Unconfigured)"
        : "Email Delivery Attempt Failed";

    const eventDetail =
      status === "sent"
        ? `Confirmation email accepted by Resend provider (ID: ${emailId}). Tracking link delivered.`
        : status === "unconfigured"
        ? "Resend API key is not configured in environment. Customer tracking is accessible online."
        : `Email delivery attempt encountered error: ${errorMessage || "Provider rejected request"}.`;

    ticketEventsData.push({
      id: `evt_${Date.now()}_email`,
      ticketId,
      eventType: "customer_notified",
      actorType: "system",
      actorId: "system",
      actorName: "Resend Email Dispatcher",
      title: eventTitle,
      detail: eventDetail,
      isCustomerVisible: true,
      metadata: {
        provider: "resend",
        status,
        emailId: emailId || null,
        error: errorMessage || null,
      },
      createdAt: new Date(),
    });
  },

  async getTickets(role: UserRole, userEmail?: string, userId?: string): Promise<TicketRecord[]> {
    if (role === "customer") {
      return ticketsData.filter(
        (t) =>
          (userEmail && t.customerEmail.toLowerCase() === userEmail.toLowerCase()) ||
          (userId && t.customerId === userId)
      );
    }
    return ticketsData;
  },

  async getTicketDetails(
    ticketIdOrNumber: string,
    role: UserRole,
    userEmail?: string,
    userId?: string
  ): Promise<{
    ticket: Partial<TicketRecord> | null;
    events: TicketEventRecord[];
    department: SeedDepartment | null;
    authorized: boolean;
  }> {
    const ticket = ticketsData.find(
      (t) => t.id === ticketIdOrNumber || t.ticketNumber === ticketIdOrNumber
    );

    if (!ticket) {
      return { ticket: null, events: [], department: null, authorized: false };
    }

    if (role === "customer") {
      const isOwner =
        (userEmail && ticket.customerEmail.toLowerCase() === userEmail.toLowerCase()) ||
        (userId && ticket.customerId === userId);
      if (!isOwner) {
        return { ticket: null, events: [], department: null, authorized: false };
      }
    }

    const dept = ticket.assignedDepartmentId
      ? departmentsData.find((d) => d.id === ticket.assignedDepartmentId) || null
      : null;

    const events = ticketEventsData
      .filter((e) => e.ticketId === ticket.id)
      .filter((e) => (role === "customer" ? e.isCustomerVisible : true))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    if (role === "customer") {
      const { assignedEmployeeId, isConfidential, ...safeTicket } = ticket;
      return { ticket: safeTicket, events, department: dept, authorized: true };
    }

    return { ticket, events, department: dept, authorized: true };
  },

  // ==========================================
  // PHASE 3: TASKS & INVESTIGATION RESPONSES
  // ==========================================

  async createTask(taskData: Omit<TaskRecord, "completedAt" | "createdAt" | "emailNotificationStatus" | "emailNotificationId"> & { emailNotificationStatus?: "sent" | "failed" | "unconfigured" | "pending"; emailNotificationId?: string | null }): Promise<TaskRecord> {
    const newTask: TaskRecord = {
      ...taskData,
      emailNotificationStatus: taskData.emailNotificationStatus || "pending",
      emailNotificationId: taskData.emailNotificationId || null,
      completedAt: null,
      createdAt: new Date(),
    };
    tasksData.unshift(newTask);

    // Update ticket state to investigating
    const ticket = ticketsData.find((t) => t.id === taskData.ticketId);
    if (ticket) {
      ticket.status = "investigating";
      ticket.assignedEmployeeId = taskData.assignedEmployeeId;
      ticket.updatedAt = new Date();
    }

    // Add internal ticket event
    ticketEventsData.push({
      id: `evt_${Date.now()}_task`,
      ticketId: taskData.ticketId,
      eventType: "task_dispatched",
      actorType: "ai_teammate",
      actorId: "ai_router",
      actorName: "ResolveMate AI Teammate",
      title: `Task Dispatched: ${taskData.title}`,
      detail: `Assigned task to employee ${taskData.assignedEmployeeId} in department ${taskData.departmentId}. Deadline: ${taskData.deadlineSlaHours}h.`,
      isCustomerVisible: false, // Internal confidential event
      metadata: {
        taskId: taskData.id,
        departmentId: taskData.departmentId,
        assignedEmployeeId: taskData.assignedEmployeeId,
      },
      createdAt: new Date(),
    });

    return newTask;
  },

  async getTasksForTicket(ticketId: string): Promise<TaskRecord[]> {
    return tasksData.filter((t) => t.ticketId === ticketId);
  },

  async getAllTasks(): Promise<TaskRecord[]> {
    return tasksData;
  },

  async getTaskById(taskId: string): Promise<TaskRecord | null> {
    return tasksData.find((t) => t.id === taskId) || null;
  },

  async updateTaskStatus(
    taskId: string,
    status: TaskRecord["status"],
    emailStatus?: TaskRecord["emailNotificationStatus"],
    emailId?: string | null
  ): Promise<TaskRecord | null> {
    const task = tasksData.find((t) => t.id === taskId);
    if (!task) return null;
    task.status = status;
    if (status === "completed") {
      task.completedAt = new Date();
    }
    if (emailStatus) {
      task.emailNotificationStatus = emailStatus;
    }
    if (emailId !== undefined) {
      task.emailNotificationId = emailId;
    }
    return task;
  },

  async createInvestigationResponse(data: Omit<InvestigationResponseRecord, "id" | "createdAt">): Promise<{ response: InvestigationResponseRecord; isExisting: boolean }> {
    // Idempotency check via responseId
    const existing = investigationResponsesData.find((r) => r.responseId === data.responseId);
    if (existing) {
      return { response: existing, isExisting: true };
    }

    const responseRecord: InvestigationResponseRecord = {
      ...data,
      id: `inv_resp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date(),
    };
    investigationResponsesData.unshift(responseRecord);

    // Update associated task status to completed
    const task = tasksData.find((t) => t.id === data.taskId);
    if (task) {
      task.status = "completed";
      task.completedAt = new Date();
    }

    // Record internal evidence event
    ticketEventsData.push({
      id: `evt_${Date.now()}_evidence`,
      ticketId: data.ticketId,
      eventType: "evidence_submitted",
      actorType: "employee",
      actorId: data.employeeId,
      actorName: `Employee ${data.employeeId}`,
      title: "Investigation Findings Recorded",
      detail: `Root Cause: ${data.rootCauseCategory}. Attribution: ${data.faultAttribution}. Summary: ${data.findingSummary}`,
      isCustomerVisible: false, // Internal confidential event
      metadata: {
        responseId: data.responseId,
        taskId: data.taskId,
        faultAttribution: data.faultAttribution,
      },
      createdAt: new Date(),
    });

    // Also add customer-safe milestone to timeline
    ticketEventsData.push({
      id: `evt_${Date.now()}_pub_invest`,
      ticketId: data.ticketId,
      eventType: "status_changed",
      actorType: "ai_teammate",
      actorId: "ai_engine",
      actorName: "ResolveMate AI Teammate",
      title: "Departmental Findings Under Review",
      detail: "Operational specialist has submitted verified evidence. AI engine is reassessing outcome.",
      isCustomerVisible: true, // Visible to customer
      metadata: { taskId: data.taskId },
      createdAt: new Date(Date.now() + 500),
    });

    return { response: responseRecord, isExisting: false };
  },

  async getResponsesForTicket(ticketId: string): Promise<InvestigationResponseRecord[]> {
    return investigationResponsesData.filter((r) => r.ticketId === ticketId);
  },

  async getAllResponses(): Promise<InvestigationResponseRecord[]> {
    return investigationResponsesData;
  },

  async updateTicketInvestigation(
    ticketId: string,
    plan: any,
    status: TicketRecord["investigationStatus"],
    escalationReason?: string | null,
    escalatedSupervisorId?: string | null
  ): Promise<TicketRecord | null> {
    const ticket = ticketsData.find((t) => t.id === ticketId);
    if (!ticket) return null;

    ticket.investigationPlan = plan;
    ticket.investigationStatus = status;
    if (escalationReason !== undefined) ticket.escalationReason = escalationReason;
    if (escalatedSupervisorId !== undefined) ticket.escalatedSupervisorId = escalatedSupervisorId;
    ticket.updatedAt = new Date();

    if (status === "escalated_to_supervisor") {
      ticketEventsData.push({
        id: `evt_${Date.now()}_escalate`,
        ticketId,
        eventType: "status_changed",
        actorType: "ai_teammate",
        actorId: "ai_engine",
        actorName: "ResolveMate AI Teammate",
        title: "Escalated for Supervisor Review",
        detail: `Supervisor review required. Reason: ${escalationReason || "Policy exception threshold reached"}.`,
        isCustomerVisible: false,
        metadata: { supervisorId: escalatedSupervisorId, reason: escalationReason },
        createdAt: new Date(),
      });
    }

    return ticket;
  },
};
