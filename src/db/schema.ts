import { pgTable, varchar, text, boolean, integer, timestamp, jsonb, index, foreignKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// 1. Users and Authentication
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    role: varchar("role", { length: 32 }).notNull().default("customer"), // 'customer' | 'employee' | 'supervisor' | 'administrator'
    passwordHash: text("password_hash").notNull(),
    avatarUrl: text("avatar_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("users_email_idx").on(table.email),
    roleIdx: index("users_role_idx").on(table.role),
  })
);

// 2. Departments
export const departments = pgTable(
  "departments",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    code: varchar("code", { length: 32 }).notNull().unique(), // e.g. PKQ, SHL, CSM, INW, FNP, SOM, MCX
    description: text("description").notNull(),
    headEmployeeId: varchar("head_employee_id", { length: 128 }),
    slaHours: integer("sla_hours").notNull().default(24),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    codeIdx: index("departments_code_idx").on(table.code),
  })
);

// 3. Employees
export const employees = pgTable(
  "employees",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    employeeId: varchar("employee_id", { length: 64 }).notNull().unique(), // e.g. EMP-PKQ-001
    fullName: varchar("full_name", { length: 255 }).notNull(),
    workEmail: varchar("work_email", { length: 255 }).notNull().unique(),
    designation: varchar("designation", { length: 255 }).notNull(),
    departmentId: varchar("department_id", { length: 128 }).notNull().references(() => departments.id),
    managerId: varchar("manager_id", { length: 128 }),
    supervisorId: varchar("supervisor_id", { length: 128 }),
    responsibilities: jsonb("responsibilities").notNull().default([]), // string[]
    skills: jsonb("skills").notNull().default([]), // string[]
    availabilityStatus: varchar("availability_status", { length: 64 }).notNull().default("available"), // 'available' | 'busy' | 'on_leave' | 'investigating'
    activeStatus: boolean("active_status").notNull().default(true),
    userId: varchar("user_id", { length: 128 }).references(() => users.id),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    empIdIdx: index("employees_employee_id_idx").on(table.employeeId),
    deptIdx: index("employees_department_id_idx").on(table.departmentId),
    availIdx: index("employees_availability_idx").on(table.availabilityStatus),
    managerIdx: index("employees_manager_id_idx").on(table.managerId),
  })
);

// 4. Company Policies
export const companyPolicies = pgTable(
  "company_policies",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    code: varchar("code", { length: 64 }).notNull().unique(), // e.g. POL-REF-001
    title: varchar("title", { length: 255 }).notNull(),
    category: varchar("category", { length: 64 }).notNull(),
    departmentId: varchar("department_id", { length: 128 }).notNull().references(() => departments.id),
    content: text("content").notNull(),
    maxRefundAmount: integer("max_refund_amount").default(0), // in USD cents or dollars
    requiresSupervisorApproval: boolean("requires_supervisor_approval").default(false),
    slaHours: integer("sla_hours").default(24),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    codeIdx: index("policies_code_idx").on(table.code),
    deptIdx: index("policies_department_id_idx").on(table.departmentId),
  })
);

// 5. Tickets
export const tickets = pgTable(
  "tickets",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    ticketNumber: varchar("ticket_number", { length: 64 }).notNull().unique(), // e.g. TKT-2026-0812
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    customerId: varchar("customer_id", { length: 128 }).notNull().references(() => users.id),
    customerEmail: varchar("customer_email", { length: 255 }).notNull(),
    customerName: varchar("customer_name", { length: 255 }).notNull(),
    orderNumber: varchar("order_number", { length: 64 }).notNull(),
    category: varchar("category", { length: 128 }).notNull(),
    priority: varchar("priority", { length: 32 }).notNull().default("medium"), // 'low' | 'medium' | 'high' | 'urgent'
    status: varchar("status", { length: 64 }).notNull().default("submitted"), // 'submitted' | 'triaged' | 'investigating' | 'action_pending' | 'action_approved' | 'verifying' | 'resolved' | 'closed'
    assignedDepartmentId: varchar("assigned_department_id", { length: 128 }).references(() => departments.id),
    assignedEmployeeId: varchar("assigned_employee_id", { length: 128 }).references(() => employees.id),
    aiConfidenceScore: integer("ai_confidence_score").default(85), // 0 to 100
    aiSummary: text("ai_summary"),
    desiredResolution: text("desired_resolution"),
    idempotencyKey: varchar("idempotency_key", { length: 128 }).unique(),
    confirmationEmailStatus: varchar("confirmation_email_status", { length: 32 }).default("pending"), // 'sent' | 'failed' | 'unconfigured' | 'pending'
    confirmationEmailId: varchar("confirmation_email_id", { length: 128 }),
    investigationPlan: jsonb("investigation_plan"), // Structured AI resolution plan
    investigationStatus: varchar("investigation_status", { length: 64 }).default("not_started"), // 'not_started' | 'planning' | 'in_investigation' | 'clarification_needed' | 'reassessing' | 'escalated_to_supervisor' | 'ready_for_action'
    escalationReason: text("escalation_reason"),
    escalatedSupervisorId: varchar("escalated_supervisor_id", { length: 128 }),
    isConfidential: boolean("is_confidential").default(false),
    resolutionStatus: varchar("resolution_status", { length: 64 }).default("unresolved"), // 'unresolved' | 'action_pending' | 'action_approved' | 'action_executed' | 'verifying' | 'verified' | 'resolved'
    resolutionOutcome: text("resolution_outcome"),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    tktNumIdx: index("tickets_number_idx").on(table.ticketNumber),
    customerIdx: index("tickets_customer_id_idx").on(table.customerId),
    statusIdx: index("tickets_status_idx").on(table.status),
    deptIdx: index("tickets_department_id_idx").on(table.assignedDepartmentId),
  })
);

// 6. Tasks (AI Investigation tasks dispatched to employees)
export const tasks = pgTable(
  "tasks",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    ticketId: varchar("ticket_id", { length: 128 }).notNull().references(() => tickets.id),
    departmentId: varchar("department_id", { length: 128 }).notNull().references(() => departments.id),
    assignedEmployeeId: varchar("assigned_employee_id", { length: 128 }).references(() => employees.id),
    title: varchar("title", { length: 255 }).notNull(),
    instructions: text("instructions").notNull(),
    taskType: varchar("task_type", { length: 64 }).notNull(), // 'physical_inspection' | 'carrier_trace' | 'warehouse_inventory_audit' | 'payment_gateway_trace' | 'customer_contact'
    status: varchar("status", { length: 32 }).notNull().default("pending"), // 'pending' | 'in_progress' | 'completed' | 'blocked'
    priority: varchar("priority", { length: 32 }).notNull().default("normal"), // 'low' | 'normal' | 'high' | 'urgent'
    dependencies: jsonb("dependencies").default([]), // string[] task IDs
    deadlineSlaHours: integer("deadline_sla_hours").default(24),
    emailNotificationStatus: varchar("email_notification_status", { length: 32 }).default("pending"), // 'sent' | 'failed' | 'unconfigured' | 'pending'
    emailNotificationId: varchar("email_notification_id", { length: 128 }),
    dueAt: timestamp("due_at"),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    ticketIdx: index("tasks_ticket_id_idx").on(table.ticketId),
    empIdx: index("tasks_employee_id_idx").on(table.assignedEmployeeId),
    statusIdx: index("tasks_status_idx").on(table.status),
  })
);

// 7. Investigation Responses (Structured employee findings)
export const investigationResponses = pgTable(
  "investigation_responses",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    taskId: varchar("task_id", { length: 128 }).notNull().references(() => tasks.id),
    ticketId: varchar("ticket_id", { length: 128 }).notNull().references(() => tickets.id),
    employeeId: varchar("employee_id", { length: 128 }).notNull().references(() => employees.id),
    responseId: varchar("response_id", { length: 128 }).unique(), // Idempotency key from Google Form response ID
    findingSummary: text("finding_summary").notNull(),
    rootCauseCategory: varchar("root_cause_category", { length: 128 }).notNull(),
    faultAttribution: varchar("fault_attribution", { length: 128 }).notNull(), // 'warehouse' | 'carrier' | 'supplier' | 'customer_misunderstanding' | 'no_fault_found'
    recommendedAction: text("recommended_action"),
    requiresFollowup: boolean("requires_followup").default(false),
    nextDepartmentId: varchar("next_department_id", { length: 128 }),
    rawFormPayload: jsonb("raw_form_payload").default({}),
    evidenceAttachments: jsonb("evidence_attachments").default([]), // { name, url, type, size }[]
    isInternalOnly: boolean("is_internal_only").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    taskIdx: index("inv_resp_task_id_idx").on(table.taskId),
    ticketIdx: index("inv_resp_ticket_id_idx").on(table.ticketId),
  })
);

// 8. Actions (Permitted business actions / remediations)
export const actions = pgTable(
  "actions",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    ticketId: varchar("ticket_id", { length: 128 }).notNull().references(() => tickets.id),
    actionType: varchar("action_type", { length: 64 }).notNull(), // 'full_refund' | 'partial_refund' | 'replacement_dispatch' | 'store_credit' | 'return_label_generated' | 'apology_credit' | 'policy_override'
    description: text("description").notNull(),
    amount: integer("amount").default(0),
    currency: varchar("currency", { length: 10 }).default("USD"),
    status: varchar("status", { length: 32 }).default("proposed"), // 'proposed' | 'pending_approval' | 'approved' | 'executed' | 'failed' | 'rejected' | 'cancelled'
    idempotencyKey: varchar("idempotency_key", { length: 128 }).unique(),
    verificationStatus: varchar("verification_status", { length: 32 }).default("unverified"), // 'unverified' | 'verifying' | 'verified' | 'failed'
    verificationDetails: jsonb("verification_details").default({}),
    providerReference: varchar("provider_reference", { length: 128 }),
    executedBy: varchar("executed_by", { length: 128 }),
    executionPayload: jsonb("execution_payload").default({}),
    executedAt: timestamp("executed_at"),
    cancelledAt: timestamp("cancelled_at"),
    cancelledBy: varchar("cancelled_by", { length: 128 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    ticketIdx: index("actions_ticket_id_idx").on(table.ticketId),
    statusIdx: index("actions_status_idx").on(table.status),
  })
);

// 9. Approvals (Supervisor sign-off)
export const approvals = pgTable(
  "approvals",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    ticketId: varchar("ticket_id", { length: 128 }).notNull().references(() => tickets.id),
    actionId: varchar("action_id", { length: 128 }).notNull().references(() => actions.id),
    requestedByEmployeeId: varchar("requested_by_employee_id", { length: 128 }).references(() => employees.id),
    supervisorId: varchar("supervisor_id", { length: 128 }).references(() => employees.id),
    status: varchar("status", { length: 32 }).default("pending"), // 'pending' | 'approved' | 'rejected' | 'info_requested'
    reason: text("reason"),
    supervisorNotes: text("supervisor_notes"),
    decidedAt: timestamp("decided_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    ticketIdx: index("approvals_ticket_id_idx").on(table.ticketId),
    actionIdx: index("approvals_action_id_idx").on(table.actionId),
    statusIdx: index("approvals_status_idx").on(table.status),
  })
);

// 10. Ticket Events (Timeline & event log)
export const ticketEvents = pgTable(
  "ticket_events",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    ticketId: varchar("ticket_id", { length: 128 }).notNull().references(() => tickets.id),
    eventType: varchar("event_type", { length: 64 }).notNull(), // 'created' | 'triage_completed' | 'task_dispatched' | 'evidence_submitted' | 'action_recommended' | 'approval_granted' | 'customer_notified' | 'status_changed'
    actorType: varchar("actor_type", { length: 32 }).notNull().default("system"), // 'ai_teammate' | 'customer' | 'employee' | 'supervisor' | 'system'
    actorId: varchar("actor_id", { length: 128 }),
    actorName: varchar("actor_name", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    detail: text("detail"),
    isCustomerVisible: boolean("is_customer_visible").notNull().default(false), // Data boundary control!
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    ticketIdx: index("ticket_events_ticket_id_idx").on(table.ticketId),
    custVisIdx: index("ticket_events_customer_visible_idx").on(table.isCustomerVisible),
  })
);

// 11. Audit History
export const auditHistory = pgTable(
  "audit_history",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    entityType: varchar("entity_type", { length: 64 }).notNull(),
    entityId: varchar("entity_id", { length: 128 }).notNull(),
    action: varchar("action", { length: 64 }).notNull(),
    userId: varchar("user_id", { length: 128 }),
    userRole: varchar("user_role", { length: 32 }),
    ipAddress: varchar("ip_address", { length: 64 }),
    beforeState: jsonb("before_state"),
    afterState: jsonb("after_state"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    entityIdx: index("audit_history_entity_idx").on(table.entityType, table.entityId),
  })
);

// Relationships
export const departmentsRelations = relations(departments, ({ many, one }) => ({
  employees: many(employees),
  policies: many(companyPolicies),
  tickets: many(tickets),
  headEmployee: one(employees, {
    fields: [departments.headEmployeeId],
    references: [employees.id],
  }),
}));

export const employeesRelations = relations(employees, ({ one, many }) => ({
  department: one(departments, {
    fields: [employees.departmentId],
    references: [departments.id],
  }),
  manager: one(employees, {
    fields: [employees.managerId],
    references: [employees.id],
    relationName: "managerRel",
  }),
  directReports: many(employees, {
    relationName: "managerRel",
  }),
  user: one(users, {
    fields: [employees.userId],
    references: [users.id],
  }),
  tasks: many(tasks),
  investigations: many(investigationResponses),
}));

export const ticketsRelations = relations(tickets, ({ one, many }) => ({
  customer: one(users, {
    fields: [tickets.customerId],
    references: [users.id],
  }),
  assignedDepartment: one(departments, {
    fields: [tickets.assignedDepartmentId],
    references: [departments.id],
  }),
  assignedEmployee: one(employees, {
    fields: [tickets.assignedEmployeeId],
    references: [employees.id],
  }),
  tasks: many(tasks),
  investigationResponses: many(investigationResponses),
  actions: many(actions),
  approvals: many(approvals),
  events: many(ticketEvents),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  ticket: one(tickets, {
    fields: [tasks.ticketId],
    references: [tickets.id],
  }),
  department: one(departments, {
    fields: [tasks.departmentId],
    references: [departments.id],
  }),
  assignedEmployee: one(employees, {
    fields: [tasks.assignedEmployeeId],
    references: [employees.id],
  }),
  responses: many(investigationResponses),
}));

export const actionsRelations = relations(actions, ({ one, many }) => ({
  ticket: one(tickets, {
    fields: [actions.ticketId],
    references: [tickets.id],
  }),
  approvals: many(approvals),
}));

export const approvalsRelations = relations(approvals, ({ one }) => ({
  ticket: one(tickets, {
    fields: [approvals.ticketId],
    references: [tickets.id],
  }),
  action: one(actions, {
    fields: [approvals.actionId],
    references: [actions.id],
  }),
  supervisor: one(employees, {
    fields: [approvals.supervisorId],
    references: [employees.id],
  }),
}));
