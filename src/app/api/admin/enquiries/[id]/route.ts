import { eq } from "drizzle-orm";
import { enquiries } from "@/db/schema";
import {
  guardAdminMutation,
  noStoreJson,
  parseJsonBody,
  parsePositiveIntId,
} from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { adminEnquiryUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  const body = await parseJsonBody(req);
  const parsed = adminEnquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid enquiry update" }, 400);
  }

  try {
    const db = getDb();
    const [item] = await db
      .update(enquiries)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(enquiries.id, id))
      .returning();

    if (!item) return noStoreJson({ error: "Not found" }, 404);

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "enquiries.update",
      entity: "enquiries",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });

    return noStoreJson({ item });
  } catch {
    return noStoreJson({ error: "Failed to update enquiry" }, 500);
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
      .delete(enquiries)
      .where(eq(enquiries.id, id))
      .returning({ id: enquiries.id });

    if (!deleted) return noStoreJson({ error: "Not found" }, 404);

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "enquiries.delete",
      entity: "enquiries",
      entityId: id,
      outcome: "success",
      ipHash: guard.ipHash,
    });

    return noStoreJson({ ok: true });
  } catch {
    return noStoreJson({ error: "Failed to delete enquiry" }, 500);
  }
}
