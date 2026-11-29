import { repository } from "@/db/repository";
import { SeedEmployee } from "@/db/seed-data";
import { AIInvestigationTask } from "./investigation";

export interface TaskAssignmentResult {
  success: boolean;
  taskId?: string;
  assignedEmployee?: SeedEmployee;
  departmentId: string;
  escalatedToSupervisor?: boolean;
  supervisor?: SeedEmployee;
  errorMessage?: string;
}

/**
 * Intelligent employee routing engine.
 * Selects the optimal available teammate in the target department matching skills,
 * designation, and active status.
 */
export async function assignInvestigationTask(
  ticketId: string,
  taskSpec: AIInvestigationTask
): Promise<TaskAssignmentResult> {
  const { employees } = await repository.getEmployees({
    departmentId: taskSpec.departmentId,
    activeStatus: true,
    limit: 100,
  });

  if (employees.length === 0) {
    return {
      success: false,
      departmentId: taskSpec.departmentId,
      errorMessage: `No active employees registered in department ${taskSpec.departmentId}.`,
    };
  }

  // Filter by availability: prefer 'available', avoid 'on_leave'
  const availableEmployees = employees.filter(
    (e) => e.availabilityStatus === "available"
  );

  // Score candidate employees based on designation matching and skill overlap
  const searchTerms = [
    taskSpec.suggestedRole.toLowerCase(),
    taskSpec.taskType.toLowerCase().replace("_", " "),
    ...taskSpec.requiredEvidence.map((ev) => ev.toLowerCase()),
  ];

  let bestCandidate: SeedEmployee | null = null;
  let highestScore = -1;

  for (const emp of availableEmployees) {
    let score = 0;
    const titleLower = emp.designation.toLowerCase();

    // Designation match bonus
    if (titleLower.includes(taskSpec.suggestedRole.toLowerCase())) {
      score += 15;
    }

    // Role keywords
    if (taskSpec.taskType === "physical_inspection" && (titleLower.includes("inspector") || titleLower.includes("quality") || titleLower.includes("supervisor"))) {
      score += 10;
    } else if (taskSpec.taskType === "carrier_trace" && (titleLower.includes("carrier") || titleLower.includes("freight") || titleLower.includes("analyst"))) {
      score += 10;
    } else if (taskSpec.taskType === "warehouse_inventory_audit" && (titleLower.includes("inventory") || titleLower.includes("warehouse") || titleLower.includes("cycle"))) {
      score += 10;
    } else if (taskSpec.taskType === "payment_gateway_trace" && (titleLower.includes("payment") || titleLower.includes("dispute") || titleLower.includes("settlement"))) {
      score += 10;
    }

    // Skills match
    emp.skills.forEach((skill) => {
      searchTerms.forEach((term) => {
        if (skill.toLowerCase().includes(term) || term.includes(skill.toLowerCase())) {
          score += 5;
        }
      });
    });

    if (score > highestScore) {
      highestScore = score;
      bestCandidate = emp;
    }
  }

  // Fallback: If no available candidates with score > 0, pick first available employee
  if (!bestCandidate && availableEmployees.length > 0) {
    bestCandidate = availableEmployees[0];
  }

  // If NO employee is available in the department, escalate to department supervisor/manager
  if (!bestCandidate) {
    // Find supervisor or VP
    const supervisor = employees.find(
      (e) => e.designation.includes("Supervisor") || e.designation.includes("Manager") || e.designation.includes("VP")
    ) || employees[0];

    const taskId = `task_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const dueAt = new Date(Date.now() + taskSpec.deadlineHours * 3600000);

    await repository.createTask({
      id: taskId,
      ticketId,
      departmentId: taskSpec.departmentId,
      assignedEmployeeId: supervisor.id,
      title: `[ESCALATION] ${taskSpec.title}`,
      instructions: `ESCALATED TO SUPERVISOR: All department specialists are currently unavailable or busy. Instructions: ${taskSpec.instructions}`,
      taskType: taskSpec.taskType,
      status: "pending",
      priority: "urgent",
      dependencies: taskSpec.dependencies,
      deadlineSlaHours: taskSpec.deadlineHours,
      dueAt,
    });

    return {
      success: true,
      taskId,
      assignedEmployee: supervisor,
      departmentId: taskSpec.departmentId,
      escalatedToSupervisor: true,
      supervisor,
    };
  }

  // Create canonical task record
  const taskId = `task_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const dueAt = new Date(Date.now() + taskSpec.deadlineHours * 3600000);

  await repository.createTask({
    id: taskId,
    ticketId,
    departmentId: taskSpec.departmentId,
    assignedEmployeeId: bestCandidate.id,
    title: taskSpec.title,
    instructions: taskSpec.instructions,
    taskType: taskSpec.taskType,
    status: "pending",
    priority: taskSpec.priority,
    dependencies: taskSpec.dependencies,
    deadlineSlaHours: taskSpec.deadlineHours,
    dueAt,
  });

  return {
    success: true,
    taskId,
    assignedEmployee: bestCandidate,
    departmentId: taskSpec.departmentId,
    escalatedToSupervisor: false,
  };
}
