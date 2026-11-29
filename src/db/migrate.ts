import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDb, getPool, getConnectionString } from "./index";

async function runMigrations() {
  const url = getConnectionString();
  const parsed = new URL(url);
  console.log(`Applying Drizzle migrations to ${parsed.hostname}/${parsed.pathname.replace(/^\//, "")}...`);

  const db = getDb();
  await migrate(db, { migrationsFolder: "./src/db/migrations" });
  console.log("Migrations applied successfully.");
  await getPool().end();
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err.message || err);
  process.exit(1);
});
