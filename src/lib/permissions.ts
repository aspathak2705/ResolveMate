export type UserRole = "customer" | "employee" | "supervisor" | "administrator";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  employeeId?: string | null;
  departmentId?: string | null;
}

export const PERMISSIONS = {
  // Directory & Intelligence
  DIRECTORY_VIEW_PUBLIC: ["customer", "employee", "supervisor", "administrator"] as UserRole[],
  DIRECTORY_VIEW_INTERNAL: ["employee", "supervisor", "administrator"] as UserRole[],
  DIRECTORY_MANAGE: ["administrator"] as UserRole[],
  
  // Policies
  POLICIES_VIEW: ["employee", "supervisor", "administrator"] as UserRole[],
  POLICIES_MANAGE: ["administrator"] as UserRole[],
  
  // Tickets
  TICKET_CREATE: ["customer", "employee", "supervisor", "administrator"] as UserRole[],
  TICKET_VIEW_ALL: ["employee", "supervisor", "administrator"] as UserRole[],
  TICKET_VIEW_INTERNAL_NOTES: ["employee", "supervisor", "administrator"] as UserRole[],
  
  // Investigation & Tasks
  TASK_ASSIGN: ["supervisor", "administrator"] as UserRole[],
  TASK_SUBMIT_FINDINGS: ["employee", "supervisor", "administrator"] as UserRole[],
  TASK_VIEW_CONFIDENTIAL: ["employee", "supervisor", "administrator"] as UserRole[],
  
  // Actions & Approvals
  ACTION_PROPOSE: ["employee", "supervisor", "administrator"] as UserRole[],
  ACTION_APPROVE: ["supervisor", "administrator"] as UserRole[],
  ACTION_EXECUTE: ["supervisor", "administrator"] as UserRole[],
  
  // Audit & System
  AUDIT_VIEW: ["administrator"] as UserRole[],
  COMPANY_INTEL_MANAGE: ["supervisor", "administrator"] as UserRole[],
} as const;

export function hasPermission(role: UserRole, permission: keyof typeof PERMISSIONS): boolean {
  return PERMISSIONS[permission].includes(role);
}

/**
 * Filter data sent to customers to enforce absolute data boundaries.
 * Employee work emails, supervisor notes, internal evidence, and internal discussions
 * are completely stripped.
 */
export function sanitizeTicketForCustomer<T extends Record<string, any>>(ticket: T): Partial<T> {
  const {
    assignedEmployee,
    assignedEmployeeId,
    internalNotes,
    investigationResponses,
    tasks,
    auditLogs,
    isConfidential,
    ...customerSafe
  } = ticket;

  return customerSafe as Partial<T>;
}
