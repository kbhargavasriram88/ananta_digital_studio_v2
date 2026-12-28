import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { enquiries } from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { sendEnquiryNotification } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp, hashIp, verifySameOrigin } from "@/lib/security";
import { publicEnquirySchema } from "@/lib/validation";

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }
  if (!token) return false;

  try {
    const formData = new URLSearchParams({
      secret,
      response: token,
      remoteip: ip,
    });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

function generateReferenceCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ENQ-${datePart}-${randPart}`;
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const clientIp = extractClientIp(req.headers);
  const ipHash = hashIp(clientIp);
  const rate = await checkRateLimit("public_enquiry", ipHash, 5, 10 * 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many enquiries submitted. Please wait a few minutes." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = publicEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your enquiry details and try again." },
      { status: 400 }
    );
  }

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, clientIp);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: "Human verification failed. Please retry." },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Enquiry service is currently unavailable. Please contact us via WhatsApp." },
      { status: 503 }
    );
  }

  const referenceCode = generateReferenceCode();

  try {
    const db = getDb();
    const [created] = await db
      .insert(enquiries)
      .values({
        referenceCode,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        serviceKey: parsed.data.serviceKey,
        productName: parsed.data.productName,
        eventDate: parsed.data.eventDate,
        location: parsed.data.location,
        notes: parsed.data.notes,
        status: "New",
        sourceIpHash: ipHash,
      })
      .returning({ id: enquiries.id, referenceCode: enquiries.referenceCode });

    await writeAuditLog({
      action: "enquiry.public_submit",
      entity: "enquiries",
      entityId: created?.id,
      outcome: "success",
      ipHash,
      meta: { serviceKey: parsed.data.serviceKey },
    });

    await sendEnquiryNotification({
      referenceCode,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      serviceKey: parsed.data.serviceKey,
      productName: parsed.data.productName,
      eventDate: parsed.data.eventDate,
      location: parsed.data.location,
      notes: parsed.data.notes,
    });

    return NextResponse.json(
      { ok: true, referenceCode: created?.referenceCode ?? referenceCode },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save your enquiry right now. Please try WhatsApp." },
      { status: 500 }
    );
  }
}
