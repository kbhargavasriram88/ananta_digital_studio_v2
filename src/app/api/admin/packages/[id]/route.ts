import { eq } from "drizzle-orm";
import { packages } from "@/db/schema";
import { guardAdminMutation, noStoreJson, parseJsonBody, parsePositiveIntId } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { packageInputSchema } from "@/lib/validation";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  const body = await parseJsonBody(req);
  const parsed = packageInputSchema.partial().strict().safeParse(body);
  if (!parsed.success) return noStoreJson({ error: "Invalid package update" }, 400);

  try {
    const db = getDb();
    const [item] = await db
      .update(packages)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(packages.id, id))
      .returning();
    if (!item) return noStoreJson({ error: "Not found" }, 404);
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "packages.update",
      entity: "packages",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ item });
  } catch {
    return noStoreJson({ error: "Failed to update package" }, 500);
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  try {
    const db = getDb();
    const [deleted] = await db.delete(packages).where(eq(packages.id, id)).returning({ id: packages.id });
    if (!deleted) return noStoreJson({ error: "Not found" }, 404);
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "packages.delete",
      entity: "packages",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ ok: true });
  } catch {
    return noStoreJson({ error: "Failed to delete package" }, 500);
  }
}
