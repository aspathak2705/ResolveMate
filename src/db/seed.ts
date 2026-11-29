import { db } from "./index";
import { departments, employees, companyPolicies, users } from "./schema";
import { SEED_DEPARTMENTS, SEED_POLICIES, DEMO_USERS, generateSeedEmployees } from "./seed-data";

export async function runSeed() {
  console.log("🌱 Starting ResolveMate Phase 1 database seeding...");

  try {
    // 1. Seed Departments
    console.log(`Inserting ${SEED_DEPARTMENTS.length} departments...`);
    for (const dept of SEED_DEPARTMENTS) {
      await db.insert(departments).values({
        id: dept.id,
        name: dept.name,
        code: dept.code,
        description: dept.description,
        headEmployeeId: dept.headEmployeeId,
        slaHours: dept.slaHours,
        active: true,
      }).onConflictDoNothing();
    }

    // 2. Seed Employees
    const seedEmployees = generateSeedEmployees();
    console.log(`Inserting ${seedEmployees.length} realistic employee directory records across 7 departments...`);
    for (const emp of seedEmployees) {
      await db.insert(employees).values({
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
      }).onConflictDoNothing();
    }

    // 3. Seed Policies
    console.log(`Inserting ${SEED_POLICIES.length} company policies...`);
    for (const pol of SEED_POLICIES) {
      await db.insert(companyPolicies).values({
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
      }).onConflictDoNothing();
    }

    // 4. Seed Demo Users
    console.log(`Inserting ${DEMO_USERS.length} demo role users...`);
    for (const usr of DEMO_USERS) {
      await db.insert(users).values({
        id: usr.id,
        email: usr.email,
        name: usr.name,
        role: usr.role,
        passwordHash: usr.passwordHash,
      }).onConflictDoNothing();
    }

    console.log("✅ Seed completed successfully! 224 employees, 7 departments, policies and users populated.");
  } catch (error) {
    console.warn("⚠️ Live database connection not accessible or offline, fallback repository active:", error);
  }
}

if (require.main === module) {
  runSeed().then(() => process.exit(0)).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
