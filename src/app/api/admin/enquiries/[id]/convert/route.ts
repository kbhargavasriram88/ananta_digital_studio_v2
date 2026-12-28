import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { bookings, enquiries } from "@/db/schema";
import {
  guardAdminMutation,
  noStoreJson,
  parsePositiveIntId,
} from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) return noStoreJson({ error: "Invalid id" }, 400);

  try {
    const db = getDb();
    const result = await db.transaction(async (tx) => {
      const [enquiry] = await tx
        .select()
        .from(enquiries)
        .where(eq(enquiries.id, id))
        .limit(1);

      if (!enquiry) {
        return { status: "not_found" as const };
      }

      const existingBooking = await tx
        .select({ id: bookings.id })
        .from(bookings)
        .where(eq(bookings.enquiryId, id))
        .limit(1);

      if (existingBooking.length > 0 || enquiry.status === "Converted") {
        return { status: "already_converted" as const };
      }

      const refCode = `BKG-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
      const eventDate = enquiry.eventDate || new Date().toISOString().slice(0, 10);

      const [booking] = await tx
        .insert(bookings)
        .values({
          referenceCode: refCode,
          enquiryId: enquiry.id,
          customerName: enquiry.name,
          phone: enquiry.phone,
          serviceName: enquiry.productName
            ? `${enquiry.serviceKey} — ${enquiry.productName}`
            : enquiry.serviceKey,
          eventDate,
          location: enquiry.location,
          notes: enquiry.notes,
          status: "Pending",
          amountInr: 0,
          paymentStatus: "Unpaid",
        })
        .returning();

      await tx
        .update(enquiries)
        .set({ status: "Converted", updatedAt: new Date() })
        .where(eq(enquiries.id, id));

      return { status: "ok" as const, booking };
    });

    if (result.status === "not_found") {
      return noStoreJson({ error: "Enquiry not found" }, 404);
    }
    if (result.status === "already_converted") {
      return noStoreJson({ error: "Enquiry already converted" }, 409);
    }

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "enquiries.convert_to_booking",
      entity: "bookings",
      entityId: result.booking?.id,
      outcome: "success",
      ipHash: guard.ipHash,
      meta: { enquiryId: id },
    });

    return noStoreJson({ booking: result.booking }, 201);
  } catch {
    return noStoreJson({ error: "Failed to convert enquiry" }, 500);
  }
}
