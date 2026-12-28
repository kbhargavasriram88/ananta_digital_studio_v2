import { eq } from "drizzle-orm";
import { products } from "@/db/schema";
import { guardAdminMutation, noStoreJson, parseJsonBody, parsePositiveIntId } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { productInputSchema } from "@/lib/validation";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  const body = await parseJsonBody(req);
  const parsed = productInputSchema.partial().strict().safeParse(body);
  if (!parsed.success) return noStoreJson({ error: "Invalid product update" }, 400);

  try {
    const db = getDb();
    const [item] = await db
      .update(products)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    if (!item) return noStoreJson({ error: "Not found" }, 404);
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "products.update",
      entity: "products",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ item });
  } catch {
    return noStoreJson({ error: "Failed to update product" }, 500);
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const id = parsePositiveIntId((await context.params).id);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  try {
    const db = getDb();
    const [deleted] = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
    if (!deleted) return noStoreJson({ error: "Not found" }, 404);
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "products.delete",
      entity: "products",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ ok: true });
  } catch {
    return noStoreJson({ error: "Failed to delete product" }, 500);
  }
}
