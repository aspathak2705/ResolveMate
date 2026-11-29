import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/db/repository";
import { reassessInvestigationAfterResponse } from "@/lib/reassessment";
import { z } from "zod";
import crypto from "crypto";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const formWebhookPayloadSchema = z.object({
  formId: z.string().optional(),
  responseId: z.string().min(1, "Google Form response ID is required"),
  submittedAt: z.string().optional(),
  ticketId: z.string().min(1, "Ticket ID is required"),
  taskId: z.string().min(1, "Task ID is required"),
  employeeEmail: z.string().email("Valid employee email required").optional(),
  employeeId: z.string().optional(),
  findingSummary: z.string().min(5, "Finding summary is required"),
  rootCauseCategory: z.string().default("operational_discrepancy"),
  faultAttribution: z.enum([
    "warehouse",
    "carrier",
    "supplier",
    "customer_misunderstanding",
    "no_fault_found",
  ]).default("carrier"),
  recommendedAction: z.string().optional(),
  requiresFollowup: z.boolean().default(false),
  nextDepartmentId: z.string().optional(),
  rawAnswers: z.record(z.any()).optional(),
  evidenceAttachments: z.array(z.any()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate webhook request via shared secret (supports both canonical & bridge var names)
    const configuredSecret =
      process.env.GOOGLE_FORMS_WEBHOOK_SECRET?.trim() ||
      process.env.RESOLVEMATE_WEBHOOK_SECRET?.trim();
    const providedSecret =
      req.headers.get("x-webhook-secret") ||
      req.headers.get("authorization")?.replace("Bearer ", "");

    if (!configuredSecret) {
      console.warn("⚠️ Webhook secret (GOOGLE_FORMS_WEBHOOK_SECRET / RESOLVEMATE_WEBHOOK_SECRET) is not configured.");
      return NextResponse.json(
        {
          error: "Webhook unconfigured",
          message: "GOOGLE_FORMS_WEBHOOK_SECRET or RESOLVEMATE_WEBHOOK_SECRET must be set in server environment.",
        },
        { status: 503 }
      );
    }

    if (!providedSecret || !safeCompare(providedSecret, configuredSecret)) {
      console.warn("❌ Webhook authentication failed: invalid or missing secret.");
      return NextResponse.json(
        { error: "Unauthorized", message: "Invalid or missing webhook secret." },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body = await req.json();

    // Support lightweight connection ping from Apps Script test function
    if (body.ping || body.test) {
      return NextResponse.json({
        success: true,
        message: "ResolveMate Google Forms Webhook authenticated successfully. Ready to ingest submissions.",
        timestamp: new Date().toISOString(),
      });
    }

    // 3. Parse and validate JSON payload
    const parsed = formWebhookPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid Google Form response payload",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // 3. Verify target Ticket and Task existence
    const ticketDetail = await repository.getTicketDetails(payload.ticketId, "administrator");
    if (!ticketDetail.ticket) {
      return NextResponse.json(
        {
          error: "Ticket not found",
          message: `No canonical ticket found matching ticketId '${payload.ticketId}'.`,
        },
        { status: 404 }
      );
    }

    const ticketTasks = await repository.getTasksForTicket(ticketDetail.ticket.id!);
    const task =
      (await repository.getTaskById(payload.taskId)) ||
      ticketTasks.find((t) => t.id === payload.taskId);

    if (!task) {
      return NextResponse.json(
        {
          error: "Task not found",
          message: `No task found matching taskId '${payload.taskId}' for ticket '${payload.ticketId}'. Refusing fabricated or nonexistent task attachment.`,
        },
        { status: 404 }
      );
    }

    if (task.ticketId !== ticketDetail.ticket.id && task.ticketId !== ticketDetail.ticket.ticketNumber) {
      return NextResponse.json(
        {
          error: "Task ticket mismatch",
          message: `Task '${payload.taskId}' does not belong to ticket '${payload.ticketId}'.`,
        },
        { status: 400 }
      );
    }

    // 4. Validate employee association strictly
    let employeeId = payload.employeeId || task.assignedEmployeeId;
    if (payload.employeeEmail) {
      const { employees: dirEmployees } = await repository.getEmployees({ limit: 250 });
      const matchedEmployee = dirEmployees.find(
        (e) => e.workEmail.toLowerCase() === payload.employeeEmail?.toLowerCase()
      );
      if (!matchedEmployee) {
        return NextResponse.json(
          {
            error: "Unknown employee",
            message: `Submitter email '${payload.employeeEmail}' does not match any verified directory employee.`,
          },
          { status: 403 }
        );
      }

      const isAssignedEmployee = matchedEmployee.id === task.assignedEmployeeId;
      const isDeptSupervisor =
        matchedEmployee.departmentId === task.departmentId &&
        (matchedEmployee.designation.includes("Supervisor") ||
          matchedEmployee.designation.includes("Manager") ||
          matchedEmployee.designation.includes("VP"));

      if (task.assignedEmployeeId && !isAssignedEmployee && !isDeptSupervisor) {
        return NextResponse.json(
          {
            error: "Employee task mismatch",
            message: `Employee '${matchedEmployee.workEmail}' is not assigned to task '${task.id}'.`,
          },
          { status: 403 }
        );
      }

      employeeId = matchedEmployee.id;
    }

    // 5. Idempotent persistence in investigation_responses table
    const { response, isExisting } = await repository.createInvestigationResponse({
      taskId: task.id,
      ticketId: ticketDetail.ticket.id!,
      employeeId,
      responseId: payload.responseId,
      findingSummary: payload.findingSummary,
      rootCauseCategory: payload.rootCauseCategory,
      faultAttribution: payload.faultAttribution,
      recommendedAction: payload.recommendedAction || null,
      requiresFollowup: payload.requiresFollowup,
      nextDepartmentId: payload.nextDepartmentId || null,
      rawFormPayload: payload.rawAnswers || {},
      evidenceAttachments: payload.evidenceAttachments,
      isInternalOnly: true,
    });

    if (isExisting) {
      return NextResponse.json({
        success: true,
        isExisting: true,
        message: `Response '${payload.responseId}' has already been processed idempotently.`,
        responseId: response.id,
      });
    }

    // 6. Trigger AI Reassessment & Next Investigation Steps
    const reassessment = await reassessInvestigationAfterResponse(
      ticketDetail.ticket as any,
      task,
      response
    );

    return NextResponse.json({
      success: true,
      isExisting: false,
      message: "Google Form response verified, persisted, and AI reassessed.",
      responseRecordId: response.id,
      taskStatus: "completed",
      reassessment: {
        action: reassessment.action,
        reason: reassessment.reason,
        escalatedToSupervisor: reassessment.escalatedToSupervisor,
        nextStep: reassessment.nextStep,
      },
    });
  } catch (error: any) {
    console.error("Google Forms webhook processing error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed", message: error.message },
      { status: 500 }
    );
  }
}
