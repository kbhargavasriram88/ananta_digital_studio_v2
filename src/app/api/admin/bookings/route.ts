import crypto from "node:crypto";
import { desc } from "drizzle-orm";
import { bookings } from "@/db/schema";
import { guardAdminMutation, guardAdminRead, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { bookingCreateSchema } from "@/lib/validation";

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;
  try {
    const db = getDb();
    const rows = await db.select().from(bookings).orderBy(desc(bookings.eventDate), desc(bookings.id));
    return noStoreJson({ items: rows });
  } catch {
    return noStoreJson({ error: "Failed to load bookings" }, 500);
  }
}

export async function POST(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const body = await parseJsonBody(req);
  const parsed = bookingCreateSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid booking fields" }, 400);
  }

  const referenceCode = `BKG-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

  try {
    const db = getDb();
    const [item] = await db
      .insert(bookings)
      .values({ ...parsed.data, referenceCode })
      .returning();

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "bookings.create",
      entity: "bookings",
      entityId: item?.id,
      outcome: "success",
      ipHash: guard.ipHash,
    });

    return noStoreJson({ item }, 201);
  } catch {
    return noStoreJson({ error: "Failed to create booking" }, 500);
  }
}
