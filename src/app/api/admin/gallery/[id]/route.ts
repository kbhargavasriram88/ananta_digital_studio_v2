import { eq } from "drizzle-orm";
import { galleryItems } from "@/db/schema";
import { guardAdminMutation, noStoreJson, parseJsonBody, parsePositiveIntId } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { galleryInputSchema } from "@/lib/validation";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  const body = await parseJsonBody(req);
  const parsed = galleryInputSchema.safeParse(body);
  if (!parsed.success) return noStoreJson({ error: "Invalid gallery update" }, 400);

  try {
    const db = getDb();
    const [item] = await db
      .update(galleryItems)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(galleryItems.id, id))
      .returning();
    if (!item) return noStoreJson({ error: "Not found" }, 404);
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "gallery.update",
      entity: "gallery_items",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ item });
  } catch {
    return noStoreJson({ error: "Failed to update gallery item" }, 500);
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  try {
    const db = getDb();
    const [deleted] = await db.delete(galleryItems).where(eq(galleryItems.id, id)).returning({ id: galleryItems.id });
    if (!deleted) return noStoreJson({ error: "Not found" }, 404);
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "gallery.delete",
      entity: "gallery_items",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ ok: true });
  } catch {
    return noStoreJson({ error: "Failed to delete gallery item" }, 500);
  }
}
