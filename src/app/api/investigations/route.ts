import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { generateInvestigationPlan } from "@/lib/investigation";
import { assignInvestigationTask } from "@/lib/routing";
import { sendEmployeeTaskNotification } from "@/lib/employee-email";
import { z } from "zod";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: "Authentication required to access internal investigation workspace.",
        },
        { status: 401 }
      );
    }
    const currentRole = session.role;

    // Server-side RBAC: Customers strictly forbidden from company investigation workspace
    if (currentRole === "customer") {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: "Internal investigation workspace is restricted to enterprise employees, supervisors, and administrators.",
        },
        { status: 403 }
      );
    }

    const allTickets = await repository.getTickets(currentRole);
    const allTasks = await repository.getAllTasks();
    const allResponses = await repository.getAllResponses();
    const departments = await repository.getDepartments();
    const { employees } = await repository.getEmployees({ limit: 250 });
    const allActions = await repository.getAllActions();

    // Enforce employee-level workspace isolation (employees see only assigned tasks & related tickets)
    const isEmployeeOnly = currentRole === "employee";
    const empId = session.employeeId;

    const tasks = isEmployeeOnly
      ? empId
        ? allTasks.filter((t) => t.assignedEmployeeId === empId)
        : []
      : allTasks;

    const assignedTicketIds = new Set(tasks.map((t) => t.ticketId));
    const tickets = isEmployeeOnly
      ? allTickets.filter(
          (t) => assignedTicketIds.has(t.id) || (empId && t.assignedEmployeeId === empId)
        )
      : allTickets;

    const visibleTicketIds = new Set(tickets.map((t) => t.id));
    const responses = isEmployeeOnly
      ? allResponses.filter((r) => visibleTicketIds.has(r.ticketId))
      : allResponses;
    const actions = isEmployeeOnly
      ? allActions.filter((a) => visibleTicketIds.has(a.ticketId))
      : allActions;

    const pendingApprovals = isEmployeeOnly ? [] : await repository.getPendingApprovals();
    const auditLogs = isEmployeeOnly ? [] : await repository.getAuditHistory();

    return NextResponse.json({
      success: true,
      role: currentRole,
      tickets,
      tasks,
      responses,
      departments,
      employees,
      actions,
      pendingApprovals,
      auditLogs: auditLogs.slice(-25).reverse(),
      stats: {
        totalTickets: tickets.length,
        inInvestigation: tickets.filter((t) => t.status === "investigating").length,
        tasksPending: tasks.filter((t) => t.status === "pending").length,
        tasksCompleted: tasks.filter((t) => t.status === "completed").length,
        escalatedToSupervisor: tickets.filter((t) => t.investigationStatus === "escalated_to_supervisor").length,
        readyForAction: tickets.filter((t) => t.investigationStatus === "ready_for_action").length,
        pendingApprovals: pendingApprovals.length,
        actionsExecuted: actions.filter((a) => a.status === "executed").length,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch investigation workspace data", message: error.message },
      { status: 500 }
    );
  }
}

const dispatchInvestigationSchema = z.object({
  ticketId: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = session.role;

    if (currentRole === "customer") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = dispatchInvestigationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid ticketId" }, { status: 400 });
    }

    const { ticketId } = parsed.data;
    const ticketDetail = await repository.getTicketDetails(ticketId, "administrator");
    const ticket = ticketDetail.ticket as any;

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    // 1. Generate structured AI Investigation Plan
    const plan = await generateInvestigationPlan(ticket);

    // 2. Route task to best available employee in target department
    const taskSpec = plan.tasks[0];
    const routingResult = await assignInvestigationTask(ticket.id, taskSpec);

    if (!routingResult.success || !routingResult.assignedEmployee || !routingResult.taskId) {
      return NextResponse.json(
        {
          error: "Routing failure",
          message: routingResult.errorMessage || "Failed to assign task to employee.",
        },
        { status: 422 }
      );
    }

    const createdTask = await repository.getTaskById(routingResult.taskId);

    // 3. Dispatch internal contextual email to assigned employee via Resend
    let emailStatus = { status: "unconfigured", message: "" };
    if (createdTask) {
      const emailRes = await sendEmployeeTaskNotification(
        ticket,
        createdTask,
        routingResult.assignedEmployee
      );
      emailStatus = {
        status: emailRes.status,
        message: emailRes.error || `Notification processed for ${routingResult.assignedEmployee.workEmail}`,
      };
    }

    // 4. Update ticket investigation plan
    await repository.updateTicketInvestigation(
      ticket.id,
      plan,
      routingResult.escalatedToSupervisor ? "escalated_to_supervisor" : "in_investigation",
      routingResult.escalatedToSupervisor ? "All specialists busy, escalated to supervisor" : null,
      routingResult.escalatedToSupervisor ? routingResult.supervisor?.id : null
    );

    return NextResponse.json({
      success: true,
      plan,
      task: createdTask,
      assignedEmployee: {
        id: routingResult.assignedEmployee.id,
        name: routingResult.assignedEmployee.fullName,
        designation: routingResult.assignedEmployee.designation,
        email: routingResult.assignedEmployee.workEmail,
      },
      emailDelivery: emailStatus,
      escalatedToSupervisor: routingResult.escalatedToSupervisor,
    });
  } catch (error: any) {
    console.error("Investigation dispatch exception:", error);
    return NextResponse.json(
      { error: "Investigation dispatch failed", message: error.message },
      { status: 500 }
    );
  }
}
