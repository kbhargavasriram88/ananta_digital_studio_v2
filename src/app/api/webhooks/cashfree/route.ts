import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { bookings, paymentEvents } from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { isCashfreeEnabled } from "@/lib/env";
import { extractClientIp, hashIp, verifyCashfreeWebhookSignature } from "@/lib/security";

export async function POST(req: Request) {
  if (!isCashfreeEnabled()) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  const webhookSecret = process.env.CASHFREE_WEBHOOK_SECRET ?? "";
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");
  const timestamp = req.headers.get("x-webhook-timestamp");
  const ipHash = hashIp(extractClientIp(req.headers));

  const verification = verifyCashfreeWebhookSignature({
    rawBody,
    signature,
    timestamp,
    secret: webhookSecret,
  });

  if (!verification.ok) {
    await writeAuditLog({
      action: "payments.cashfree_webhook",
      entity: "payment_events",
      outcome: "denied",
      ipHash,
      meta: { reason: verification.reason ?? "invalid" },
    });
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let payload: {
    type?: string;
    data?: {
      order?: { order_id?: string; order_amount?: number };
      payment?: { cf_payment_id?: string | number; payment_status?: string; payment_amount?: number };
    };
  };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Malformed webhook payload" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const orderId = String(payload.data?.order?.order_id ?? "").trim();
  const paymentId = String(payload.data?.payment?.cf_payment_id ?? "").trim();
  const paymentStatus = String(payload.data?.payment?.payment_status ?? "").trim();
  const amountInr = Math.round(Number(payload.data?.payment?.payment_amount ?? payload.data?.order?.order_amount ?? 0));

  if (!orderId || !paymentId || !paymentStatus) {
    return NextResponse.json(
      { error: "Incomplete payment event" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Service unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const db = getDb();
    const outcome = await db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: paymentEvents.id })
        .from(paymentEvents)
        .where(eq(paymentEvents.eventId, paymentId))
        .limit(1);

      if (existing.length > 0) {
        return { duplicate: true };
      }

      const [booking] = await tx
        .select()
        .from(bookings)
        .where(eq(bookings.cashfreeOrderId, orderId))
        .limit(1);

      await tx.insert(paymentEvents).values({
        provider: "cashfree",
        eventId: paymentId,
        orderId,
        bookingId: booking?.id ?? null,
        amountInr,
        status: paymentStatus,
      });

      if (booking && paymentStatus === "SUCCESS") {
        const nextPaymentStatus = amountInr >= booking.amountInr ? "Paid" : "Advance Paid";
        await tx
          .update(bookings)
          .set({
            paymentStatus: nextPaymentStatus,
            status: booking.status === "Pending" ? "Confirmed" : booking.status,
            updatedAt: new Date(),
          })
          .where(eq(bookings.id, booking.id));
      }

      return { duplicate: false, bookingId: booking?.id };
    });

    await writeAuditLog({
      action: "payments.cashfree_webhook",
      entity: "payment_events",
      entityId: paymentId,
      outcome: "success",
      ipHash,
      meta: { orderId, duplicate: outcome.duplicate, paymentStatus },
    });

    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
