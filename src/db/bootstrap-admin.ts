import * as readline from "readline";
import { repository } from "./repository";
import { getPool } from "./index";

function askQuestion(rl: readline.Interface, query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function runBootstrap() {
  const exists = await repository.hasAdministratorAccount();
  if (exists) {
    console.error("Bootstrap disabled: An administrator account already exists in PostgreSQL.");
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    console.log("=== ResolveMate First Administrator Bootstrap ===");
    const name = (await askQuestion(rl, "Administrator Full Name: ")).trim();
    const email = (await askQuestion(rl, "Administrator Email: ")).trim();
    const password = (await askQuestion(rl, "Password (min 10 chars): ")).trim();

    if (name.length < 2) throw new Error("Name must be at least 2 characters.");
    if (!email.includes("@")) throw new Error("Valid email address is required.");
    if (password.length < 10) throw new Error("Password must be at least 10 characters.");

    const admin = await repository.bootstrapFirstAdministrator({
      name,
      email,
      password,
    });

    console.log(`First administrator created successfully: ${admin.email} (id: ${admin.id}).`);
    console.log("Bootstrap is now permanently disabled.");
  } finally {
    rl.close();
    await getPool().end();
  }
}

runBootstrap().catch((err) => {
  console.error("Administrator bootstrap failed:", err?.message || err);
  process.exit(1);
});
