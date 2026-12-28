import { asc } from "drizzle-orm";
import { testimonials } from "@/db/schema";
import { guardAdminMutation, guardAdminRead, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { testimonialInputSchema } from "@/lib/validation";

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;
  try {
    const db = getDb();
    const rows = await db.select().from(testimonials).orderBy(asc(testimonials.sortOrder), asc(testimonials.id));
    return noStoreJson({ items: rows });
  } catch {
    return noStoreJson({ error: "Failed to load testimonials" }, 500);
  }
}

export async function POST(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const body = await parseJsonBody(req);
  const parsed = testimonialInputSchema.safeParse(body);
  if (!parsed.success) return noStoreJson({ error: "Invalid testimonial fields" }, 400);

  try {
    const db = getDb();
    const [item] = await db.insert(testimonials).values(parsed.data).returning();
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "testimonials.create",
      entity: "testimonials",
      entityId: item?.id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ item }, 201);
  } catch {
    return noStoreJson({ error: "Failed to create testimonial" }, 500);
  }
}
