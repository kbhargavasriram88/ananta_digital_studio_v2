import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { bookings, packages } from "@/db/schema";
import { guardAdminMutation, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { isCashfreeEnabled } from "@/lib/env";
import { cashfreeOrderSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isCashfreeEnabled()) {
    return noStoreJson({ error: "Online payments are disabled" }, 404);
  }

  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const envMode = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
  if (!appId || !secretKey) {
    return noStoreJson({ error: "Payment gateway not configured" }, 503);
  }

  const body = await parseJsonBody(req);
  const parsed = cashfreeOrderSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid payment order request" }, 400);
  }

  try {
    const db = getDb();
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, parsed.data.bookingId))
      .limit(1);

    if (!booking) {
      return noStoreJson({ error: "Booking not found" }, 404);
    }

    // Recompute authoritative order amount on server from DB records only
    let orderAmountInr = booking.amountInr;
    if (parsed.data.packageId) {
      const [pkg] = await db
        .select({ priceInr: packages.priceInr })
        .from(packages)
        .where(eq(packages.id, parsed.data.packageId))
        .limit(1);
      if (!pkg) return noStoreJson({ error: "Package not found" }, 404);
      orderAmountInr = pkg.priceInr;
    }

    if (orderAmountInr <= 0) {
      return noStoreJson({ error: "Booking amount must be greater than zero" }, 400);
    }

    const orderId = `CF-${booking.id}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const baseUrl =
      envMode === "production"
        ? "https://api.cashfree.com/pg/orders"
        : "https://sandbox.cashfree.com/pg/orders";

    const cfRes = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": "2023-08-01",
        "x-client-id": appId,
        "x-client-secret": secretKey,
      },
      body: JSON.stringify({
        order_id: orderId,
        order_amount: orderAmountInr,
        order_currency: "INR",
        customer_details: {
          customer_id: `cust_${booking.id}`,
          customer_name: booking.customerName,
          customer_phone: booking.phone || "9441974711",
        },
        order_note: `Booking ${booking.referenceCode}`,
      }),
    });

    if (!cfRes.ok) {
      return noStoreJson({ error: "Payment gateway order creation failed" }, 502);
    }

    const cfData = (await cfRes.json()) as {
      order_id?: string;
      payment_session_id?: string;
    };

    await db
      .update(bookings)
      .set({
        cashfreeOrderId: orderId,
        amountInr: orderAmountInr,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, booking.id));

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "payments.cashfree_order_create",
      entity: "bookings",
      entityId: booking.id,
      outcome: "success",
      ipHash: guard.ipHash,
      meta: { orderId, amountInr: orderAmountInr },
    });

    return noStoreJson({
      orderId: cfData.order_id ?? orderId,
      paymentSessionId: cfData.payment_session_id ?? "",
      amountInr: orderAmountInr,
    });
  } catch {
    return noStoreJson({ error: "Payment order failed" }, 500);
  }
}
