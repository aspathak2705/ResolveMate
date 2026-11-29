import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";
import * as schema from "./schema";

// Ensure .env.local overrides any stale OS-level DATABASE_URL during local dev/CLI runs
if (!process.env.VERCEL) {
  const envLocalPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath, override: true });
  }
}

export class DatabaseUnavailableError extends Error {
  public readonly statusCode = 503;
  constructor(message: string, public readonly causeError?: unknown) {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

let poolInstance: Pool | null = null;
let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getConnectionString(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new DatabaseUnavailableError(
      "DATABASE_URL is not configured. Set Neon PostgreSQL DATABASE_URL in .env.local or deployment environment."
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!poolInstance) {
    const connectionString = getConnectionString();
    poolInstance = new Pool({
      connectionString,
      ssl: connectionString.includes("neon.tech")
        ? { rejectUnauthorized: false }
        : undefined,
      max: 10,
      connectionTimeoutMillis: 10000,
    });
  }
  return poolInstance;
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = drizzle(getPool(), { schema });
  }
  return dbInstance;
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  host?: string;
  database?: string;
  error?: string;
}> {
  try {
    const url = getConnectionString();
    const parsed = new URL(url);
    const pool = getPool();
    await pool.query("SELECT 1");
    return {
      connected: true,
      host: parsed.hostname,
      database: parsed.pathname.replace(/^\//, ""),
    };
  } catch (err: any) {
    return {
      connected: false,
      error: err?.message || "Database connection failed",
    };
  }
}

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export { schema };
