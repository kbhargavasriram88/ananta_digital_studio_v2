import crypto from "node:crypto";

export function escapeHtml(input: string): string {
  return String(input ?? "").replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

export function stripCrlf(input: string): string {
  return String(input ?? "").replace(/[\r\n]+/g, " ").trim();
}

export function hashIp(ip: string): string {
  const salt = process.env.NEXTAUTH_SECRET || "anantha-local-salt";
  return crypto.createHmac("sha256", salt).update(ip).digest("hex").slice(0, 24);
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export function verifySameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  const host = headers.get("x-forwarded-host") || headers.get("host");
  if (!origin) return true; // Non-browser / same-origin server fetch without Origin header
  if (!host) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host.toLowerCase();
  } catch {
    return false;
  }
}

export function verifyCashfreeWebhookSignature(params: {
  rawBody: string;
  signature: string | null;
  timestamp: string | null;
  secret: string;
  nowMs?: number;
  toleranceMs?: number;
}): { ok: boolean; reason?: string } {
  const {
    rawBody,
    signature,
    timestamp,
    secret,
    nowMs = Date.now(),
    toleranceMs = 5 * 60 * 1000,
  } = params;

  if (!signature || !timestamp || !secret) {
    return { ok: false, reason: "Missing signature headers or secret" };
  }

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) {
    return { ok: false, reason: "Invalid webhook timestamp" };
  }
  const tsMs = tsNum < 1e12 ? tsNum * 1000 : tsNum;
  if (Math.abs(nowMs - tsMs) > toleranceMs) {
    return { ok: false, reason: "Stale or replayed webhook timestamp" };
  }

  const expectedB64 = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}${rawBody}`)
    .digest("base64");

  const sigBuf = Buffer.from(signature.trim(), "utf8");
  const expBuf = Buffer.from(expectedB64, "utf8");
  if (sigBuf.length !== expBuf.length) {
    return { ok: false, reason: "Invalid webhook signature" };
  }
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, reason: "Invalid webhook signature" };
  }
  return { ok: true };
}
