import { eq } from "drizzle-orm";
import { bookings } from "@/db/schema";
import {
  guardAdminMutation,
  noStoreJson,
  parseJsonBody,
  parsePositiveIntId,
} from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { bookingUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  const body = await parseJsonBody(req);
  const parsed = bookingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid booking update" }, 400);
  }

  try {
    const db = getDb();
    const [item] = await db
      .update(bookings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();

    if (!item) return noStoreJson({ error: "Not found" }, 404);

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "bookings.update",
      entity: "bookings",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
      meta: parsed.data.status ? { status: parsed.data.status } : undefined,
    });

    return noStoreJson({ item });
  } catch {
    return noStoreJson({ error: "Failed to update booking" }, 500);
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(bookings)
      .where(eq(bookings.id, id))
      .returning({ id: bookings.id });

    if (!deleted) return noStoreJson({ error: "Not found" }, 404);

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "bookings.delete",
      entity: "bookings",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });

    return noStoreJson({ ok: true });
  } catch {
    return noStoreJson({ error: "Failed to delete booking" }, 500);
  }
}
