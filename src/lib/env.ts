import "server-only";
import { z } from "zod";

const baseEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (v) => /^postgres(ql)?:\/\//i.test(v) && /[?&]sslmode=require(?:&|$)/i.test(v),
      "DATABASE_URL must be a PostgreSQL connection string with sslmode=require"
    ),
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  NEXTAUTH_URL: z.string().url().optional(),
  OWNER_EMAIL_ALLOWLIST: z.string().min(3, "OWNER_EMAIL_ALLOWLIST is required"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
  RESEND_FROM_EMAIL: z.string().min(3, "RESEND_FROM_EMAIL is required"),
  STUDIO_NOTIFICATION_EMAIL: z.string().email("STUDIO_NOTIFICATION_EMAIL must be a valid email"),
  TURNSTILE_SITE_KEY: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  CASHFREE_ENABLED: z.enum(["true", "false"]).optional().default("false"),
  CASHFREE_ENV: z.enum(["sandbox", "production"]).optional().default("sandbox"),
  CASHFREE_APP_ID: z.string().optional(),
  CASHFREE_SECRET_KEY: z.string().optional(),
  CASHFREE_WEBHOOK_SECRET: z.string().optional(),
});

export const serverEnvSchema = baseEnvSchema.superRefine((data, ctx) => {
  const emails = data.OWNER_EMAIL_ALLOWLIST.split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (emails.length === 0 || emails.some((e) => !z.string().email().safeParse(e).success)) {
    ctx.addIssue({
      code: "custom",
      path: ["OWNER_EMAIL_ALLOWLIST"],
      message: "OWNER_EMAIL_ALLOWLIST must contain one or more valid comma-separated emails",
    });
  }
  if (data.CASHFREE_ENABLED === "true") {
    if (!data.CASHFREE_APP_ID?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["CASHFREE_APP_ID"],
        message: "CASHFREE_APP_ID is required when CASHFREE_ENABLED=true",
      });
    }
    if (!data.CASHFREE_SECRET_KEY?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["CASHFREE_SECRET_KEY"],
        message: "CASHFREE_SECRET_KEY is required when CASHFREE_ENABLED=true",
      });
    }
    if (!data.CASHFREE_WEBHOOK_SECRET?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["CASHFREE_WEBHOOK_SECRET"],
        message: "CASHFREE_WEBHOOK_SECRET is required when CASHFREE_ENABLED=true",
      });
    }
  }
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function validateEnv(rawEnv: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(rawEnv);
}

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = validateEnv(process.env);
  }
  return cachedEnv;
}

export function getOwnerAllowlist(raw = process.env.OWNER_EMAIL_ALLOWLIST ?? ""): string[] {
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isCashfreeEnabled(): boolean {
  return process.env.CASHFREE_ENABLED === "true";
}
