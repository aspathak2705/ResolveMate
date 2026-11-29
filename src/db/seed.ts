import { db, getPool } from "./index";
import { departments, employees, companyPolicies } from "./schema";
import { SEED_DEPARTMENTS, SEED_POLICIES, generateSeedEmployees } from "./seed-data";

export async function runSeed() {
  console.log("Starting ResolveMate PostgreSQL directory & policy seeding...");

  // 1. Seed Departments (7)
  console.log(`Seeding ${SEED_DEPARTMENTS.length} departments...`);
  for (const dept of SEED_DEPARTMENTS) {
    await db
      .insert(departments)
      .values({
        id: dept.id,
        name: dept.name,
        code: dept.code,
        description: dept.description,
        headEmployeeId: dept.headEmployeeId,
        slaHours: dept.slaHours,
        active: true,
      })
      .onConflictDoNothing();
  }

  // 2. Seed Employees (224 approved directory records)
  const seedEmployees = generateSeedEmployees();
  console.log(`Seeding ${seedEmployees.length} employee directory records...`);
  for (const emp of seedEmployees) {
    await db
      .insert(employees)
      .values({
        id: emp.id,
        employeeId: emp.employeeId,
        fullName: emp.fullName,
        workEmail: emp.workEmail,
        designation: emp.designation,
        departmentId: emp.departmentId,
        managerId: emp.managerId,
        supervisorId: emp.supervisorId,
        responsibilities: emp.responsibilities,
        skills: emp.skills,
        availabilityStatus: emp.availabilityStatus,
        activeStatus: emp.activeStatus,
        isDemoRecord: true,
      })
      .onConflictDoNothing();
  }

  // 3. Seed Company Policies
  console.log(`Seeding ${SEED_POLICIES.length} company policies...`);
  for (const pol of SEED_POLICIES) {
    await db
      .insert(companyPolicies)
      .values({
        id: pol.id,
        code: pol.code,
        title: pol.title,
        category: pol.category,
        departmentId: pol.departmentId,
        content: pol.content,
        maxRefundAmount: pol.maxRefundAmount,
        requiresSupervisorApproval: pol.requiresSupervisorApproval,
        slaHours: pol.slaHours,
        isActive: pol.isActive,
      })
      .onConflictDoNothing();
  }

  console.log("Seed complete: 7 departments, 224 employees, and company policies populated. No demo users seeded.");
}

if (require.main === module) {
  runSeed()
    .then(async () => {
      await getPool().end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Seed failed:", err?.message || err);
      try {
        await getPool().end();
      } catch {
        // ignore pool close error
      }
      process.exit(1);
    });
}
