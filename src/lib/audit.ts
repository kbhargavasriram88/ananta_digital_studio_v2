import "server-only";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { auditLogs } from "@/db/schema";

export async function writeAuditLog(params: {
  actorEmail?: string;
  action: string;
  entity: string;
  entityId?: string | number;
  outcome: "success" | "failure" | "denied";
  ipHash?: string;
  meta?: Record<string, string | number | boolean>;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db.insert(auditLogs).values({
      actorEmail: (params.actorEmail ?? "").slice(0, 120),
      action: params.action.slice(0, 80),
      entity: params.entity.slice(0, 80),
      entityId: String(params.entityId ?? "").slice(0, 80),
      outcome: params.outcome,
      ipHash: (params.ipHash ?? "").slice(0, 64),
      metaJson: params.meta ? JSON.stringify(params.meta).slice(0, 500) : "",
    });
  } catch {
    // Audit write failures must not expose sensitive errors or break user flows
  }
}
