import "server-only";
import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import * as schema from "@/db/schema";

let poolInstance: Pool | null = null;
let dbInstance: NeonDatabase<typeof schema> | null = null;

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  return /^postgres(ql)?:\/\//i.test(url) && /[?&]sslmode=require(?:&|$)/i.test(url);
}

export function getDb(): NeonDatabase<typeof schema> {
  if (dbInstance) return dbInstance;
  const connectionString = process.env.DATABASE_URL ?? "";
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL must be configured as a PostgreSQL URL with sslmode=require");
  }
  poolInstance = new Pool({ connectionString });
  dbInstance = drizzle(poolInstance, { schema });
  return dbInstance;
}
