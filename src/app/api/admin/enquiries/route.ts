import crypto from "node:crypto";
import { desc } from "drizzle-orm";
import { enquiries } from "@/db/schema";
import { guardAdminMutation, guardAdminRead, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { adminEnquiryCreateSchema } from "@/lib/validation";

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;
  try {
    const db = getDb();
    const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
    return noStoreJson({ items: rows });
  } catch {
    return noStoreJson({ error: "Failed to load enquiries" }, 500);
  }
}

export async function POST(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const body = await parseJsonBody(req);
  const parsed = adminEnquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid enquiry fields" }, 400);
  }

  const referenceCode = `ENQ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

  try {
    const db = getDb();
    const [item] = await db
      .insert(enquiries)
      .values({ ...parsed.data, referenceCode })
      .returning();

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "enquiries.create",
      entity: "enquiries",
      entityId: item?.id,
      outcome: "success",
      ipHash: guard.ipHash,
    });

    return noStoreJson({ item }, 201);
  } catch {
    return noStoreJson({ error: "Failed to create enquiry" }, 500);
  }
}
