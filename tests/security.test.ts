import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/default-catalog";
import { validateEnv } from "@/lib/env";
import { normalizeGoogleMapsEmbedUrl, normalizeImageUrl, parseVideoUrl } from "@/lib/media-security";
import { escapeHtml, stripCrlf, verifyCashfreeWebhookSignature } from "@/lib/security";
import { bookingCreateSchema, packageInputSchema, publicEnquirySchema, settingsInputSchema } from "@/lib/validation";

const BASE_ENV = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://user:pass@ep-demo.aws.neon.tech/neondb?sslmode=require",
  NEXTAUTH_SECRET: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8",
  OWNER_EMAIL_ALLOWLIST: "nagaraju@ananthadigitalstudio.in",
  CLOUDINARY_CLOUD_NAME: "anantha-cloud",
  CLOUDINARY_API_KEY: "1234567890",
  CLOUDINARY_API_SECRET: "secret-key-value",
  RESEND_API_KEY: "re_test_12345",
  RESEND_FROM_EMAIL: "notifications@ananthadigitalstudio.in",
  STUDIO_NOTIFICATION_EMAIL: "ananthastudio974@gmail.com",
  CASHFREE_ENABLED: "false",
};

describe("Environment validation (Zod)", () => {
  it("succeeds without Cashfree secrets when CASHFREE_ENABLED=false", () => {
    const parsed = validateEnv(BASE_ENV);
    expect(parsed.CASHFREE_ENABLED).toBe("false");
  });

  it("rejects DATABASE_URL without sslmode=require", () => {
    expect(() =>
      validateEnv({
        ...BASE_ENV,
        DATABASE_URL: "postgresql://user:pass@ep-demo.aws.neon.tech/neondb",
      })
    ).toThrow();
  });

  it("requires Cashfree keys only when CASHFREE_ENABLED=true", () => {
    expect(() =>
      validateEnv({
        ...BASE_ENV,
        CASHFREE_ENABLED: "true",
      })
    ).toThrow();

    const ok = validateEnv({
      ...BASE_ENV,
      CASHFREE_ENABLED: "true",
      CASHFREE_ENV: "sandbox",
      CASHFREE_APP_ID: "cf_app",
      CASHFREE_SECRET_KEY: "cf_sec",
      CASHFREE_WEBHOOK_SECRET: "cf_wh",
    });
    expect(ok.CASHFREE_ENABLED).toBe("true");
  });
});

describe("URL protocol & embed hardening", () => {
  it("rejects javascript:, data:, blob:, http:, and protocol-relative image URLs", () => {
    expect(normalizeImageUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeImageUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(normalizeImageUrl("blob:https://example.com/123")).toBeNull();
    expect(normalizeImageUrl("http://res.cloudinary.com/demo/image/upload/a.jpg")).toBeNull();
    expect(normalizeImageUrl("//evil.com/x.jpg")).toBeNull();
    expect(normalizeImageUrl("https://user:pass@evil.com/x.jpg")).toBeNull();
    expect(normalizeImageUrl("https://drive.google.com/file/d/short/view")).toBeNull();
  });

  it("normalizes valid HTTPS and Google Drive image URLs", () => {
    expect(normalizeImageUrl("")).toBe("");
    expect(normalizeImageUrl("https://res.cloudinary.com/anantha/image/upload/v1/frame.webp")).toBe(
      "https://res.cloudinary.com/anantha/image/upload/v1/frame.webp"
    );
    expect(
      normalizeImageUrl("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?usp=sharing")
    ).toBe("https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUv");
  });

  it("rejects unsafe video URLs and enforces strict YouTube/Vimeo/Drive IDs", () => {
    expect(parseVideoUrl("javascript:alert(1)")).toBeNull();
    expect(parseVideoUrl("data:text/html,hi")).toBeNull();
    expect(parseVideoUrl("http://youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("https://youtu.be/bad")).toBeNull();

    const yt = parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(yt).toMatchObject({
      kind: "iframe",
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
      thumbUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    });

    const ig = parseVideoUrl("https://www.instagram.com/anantha_digitalstudio/");
    expect(ig?.kind).toBe("external");
  });

  it("hardens Google Maps embed URLs and iframe snippets", () => {
    expect(normalizeGoogleMapsEmbedUrl("")).toBe("");
    expect(normalizeGoogleMapsEmbedUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeGoogleMapsEmbedUrl("https://evil.example/maps/embed?pb=123")).toBeNull();
    expect(normalizeGoogleMapsEmbedUrl("http://www.google.com/maps/embed?pb=123")).toBeNull();
    expect(normalizeGoogleMapsEmbedUrl("https://www.google.com/search?q=test")).toBeNull();

    expect(
      normalizeGoogleMapsEmbedUrl("https://www.google.com/maps/embed?pb=!1m18!1m12")
    ).toBe("https://www.google.com/maps/embed?pb=!1m18!1m12");

    expect(
      normalizeGoogleMapsEmbedUrl(
        '<iframe src="https://www.google.com/maps/embed?pb=!1m18" width="600" height="450"></iframe>'
      )
    ).toBe("https://www.google.com/maps/embed?pb=!1m18");

    expect(
      normalizeGoogleMapsEmbedUrl("https://maps.google.com/maps?q=Malikipuram&output=embed")
    ).toBe("https://maps.google.com/maps?q=Malikipuram&output=embed");
  });
});

describe("Input validation, mass assignment, and XSS/CRLF sanitization", () => {
  it("blocks extra mass-assignment keys and honeypot submissions", () => {
    const massAssign = bookingCreateSchema.safeParse({
      customerName: "Test Client",
      serviceName: "Wedding",
      eventDate: "2027-01-20",
      id: 999,
      role: "owner",
    });
    expect(massAssign.success).toBe(false);

    const botTrap = publicEnquirySchema.safeParse({
      name: "Bot",
      phone: "9441974711",
      serviceKey: "Wedding",
      website: "https://spam.example",
    });
    expect(botTrap.success).toBe(false);
  });

  it("escapes stored-XSS payloads and strips email CRLF injection", () => {
    const payload = '<img src=x onerror=alert(1)>';
    const escaped = escapeHtml(payload);
    expect(escaped).toBe("&lt;img src=x onerror=alert(1)&gt;");
    expect(escaped).not.toContain("<");
    expect(escaped).not.toContain(">");

    expect(stripCrlf("Line1\r\nBcc: attacker@evil.com")).toBe("Line1 Bcc: attacker@evil.com");
  });

  it("validates studio settings with UPI QR, Google Maps, and package rules while rejecting extra DB columns", () => {
    const valid = settingsInputSchema.safeParse({
      ...DEFAULT_SETTINGS,
      upiId: "ananthastudio@upi",
      upiQrImageUrl: "https://res.cloudinary.com/anantha/image/upload/v1/qr.png",
      upiQrEnabled: true,
      googleMapsEmbedUrl: '<iframe src="https://www.google.com/maps/embed?pb=!1m18"></iframe>',
      googleMapsEnabled: true,
      packageRulesEnabled: true,
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.googleMapsEmbedUrl).toBe("https://www.google.com/maps/embed?pb=!1m18");
    }

    const withDbCols = settingsInputSchema.safeParse({
      ...DEFAULT_SETTINGS,
      id: 1,
      updatedAt: new Date().toISOString(),
    });
    expect(withDbCols.success).toBe(false);

    const validPkg = packageInputSchema.safeParse({
      nameEn: "Wedding Gold",
      nameTe: "వెడ్డింగ్ గోల్డ్",
      priceInr: 45000,
      featuresEn: "Full day shoot",
      featuresTe: "పూర్తి రోజు షూట్",
      rulesEn: "30% advance required",
      rulesTe: "30% అడ్వాన్స్ అవసరం",
      serviceKey: "Wedding",
      featured: true,
      published: true,
      sortOrder: 1,
    });
    expect(validPkg.success).toBe(true);
  });
});

describe("Cashfree webhook HMAC-SHA256 verification", () => {
  const secret = "test_webhook_secret_key_12345";
  const rawBody = JSON.stringify({
    type: "PAYMENT_SUCCESS_WEBHOOK",
    data: { order: { order_id: "CF-1-ABCD", order_amount: 5000 } },
  });

  it("accepts a valid fresh signature and rejects invalid or replayed payloads", () => {
    const nowMs = 1_760_000_000_000;
    const ts = String(Math.floor(nowMs / 1000));
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${ts}${rawBody}`)
      .digest("base64");

    expect(
      verifyCashfreeWebhookSignature({ rawBody, signature: sig, timestamp: ts, secret, nowMs }).ok
    ).toBe(true);

    // Tampered body
    expect(
      verifyCashfreeWebhookSignature({
        rawBody: rawBody.replace("5000", "1"),
        signature: sig,
        timestamp: ts,
        secret,
        nowMs,
      }).ok
    ).toBe(false);

    // Wrong signature
    expect(
      verifyCashfreeWebhookSignature({
        rawBody,
        signature: "invalid_signature_base64==",
        timestamp: ts,
        secret,
        nowMs,
      }).ok
    ).toBe(false);

    // Stale (> 5 minutes old) replay attempt
    const staleTs = String(Math.floor((nowMs - 10 * 60 * 1000) / 1000));
    const staleSig = crypto
      .createHmac("sha256", secret)
      .update(`${staleTs}${rawBody}`)
      .digest("base64");
    expect(
      verifyCashfreeWebhookSignature({
        rawBody,
        signature: staleSig,
        timestamp: staleTs,
        secret,
        nowMs,
      }).ok
    ).toBe(false);
  });
});
