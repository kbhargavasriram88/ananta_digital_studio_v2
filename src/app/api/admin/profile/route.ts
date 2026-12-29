import bcrypt from "bcryptjs";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { adminUsers, auditLogs } from "@/db/schema";
import { guardAdminMutation, guardAdminRead, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { normalizeImageUrl } from "@/lib/media-security";

const safeAvatarSchema = z
  .string()
  .max(500)
  .transform((val, ctx) => {
    const normalized = normalizeImageUrl(val);
    if (normalized === null) {
      ctx.addIssue({
        code: "custom",
        message: "Profile image URL must be a valid HTTPS URL or Google Drive share link",
      });
      return z.NEVER;
    }
    return normalized;
  });

const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "Display name must be at least 2 characters").max(100).optional(),
    avatarUrl: safeAvatarSchema.optional(),
    currentPassword: z.string().max(200).optional(),
    newPassword: z.string().max(200).optional(),
    confirmPassword: z.string().max(200).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const wantsPasswordChange = Boolean(
      data.currentPassword || data.newPassword || data.confirmPassword
    );
    if (!wantsPasswordChange) return;
    if (!data.currentPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["currentPassword"],
        message: "Current password is required to change your password",
      });
    }
    if (!data.newPassword || data.newPassword.length < 10) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "New password must be at least 10 characters",
      });
    }
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "New password and confirmation do not match",
      });
    }
    if (data.newPassword && data.currentPassword && data.newPassword === data.currentPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "New password must be different from your current password",
      });
    }
  });

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;

  try {
    const db = getDb();
    const [user] = await db
      .select({
        id: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        avatarUrl: adminUsers.avatarUrl,
        role: adminUsers.role,
        active: adminUsers.active,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      })
      .from(adminUsers)
      .where(eq(adminUsers.email, guard.actor.email))
      .limit(1);

    if (!user) {
      return noStoreJson({ error: "Admin account not found" }, 404);
    }

    const recentLogs = await db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        entity: auditLogs.entity,
        outcome: auditLogs.outcome,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .where(eq(auditLogs.actorEmail, guard.actor.email))
      .orderBy(desc(auditLogs.createdAt))
      .limit(8);

    return noStoreJson({ profile: user, recentLogs });
  } catch {
    return noStoreJson({ error: "Failed to load admin profile" }, 500);
  }
}

export async function PATCH(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const body = await parseJsonBody(req);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return noStoreJson({ error: issue?.message ?? "Invalid profile values" }, 400);
  }

  try {
    const db = getDb();
    const [existing] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, guard.actor.email))
      .limit(1);

    if (!existing) {
      return noStoreJson({ error: "Admin account not found" }, 404);
    }

    const changingPassword = Boolean(parsed.data.newPassword);
    let nextPasswordHash: string | undefined;

    if (changingPassword) {
      const ok = await bcrypt.compare(parsed.data.currentPassword ?? "", existing.passwordHash);
      if (!ok) {
        await writeAuditLog({
          actorEmail: guard.actor.email,
          action: "admin.password.change",
          entity: "admin_users",
          entityId: existing.id,
          outcome: "failure",
          ipHash: guard.ipHash,
        });
        return noStoreJson({ error: "Current password is incorrect" }, 400);
      }
      nextPasswordHash = await bcrypt.hash(parsed.data.newPassword!, 12);
    }

    const updates: {
      name?: string;
      avatarUrl?: string;
      passwordHash?: string;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.avatarUrl !== undefined) updates.avatarUrl = parsed.data.avatarUrl;
    if (nextPasswordHash) updates.passwordHash = nextPasswordHash;

    const [updated] = await db
      .update(adminUsers)
      .set(updates)
      .where(eq(adminUsers.id, existing.id))
      .returning({
        id: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        avatarUrl: adminUsers.avatarUrl,
        role: adminUsers.role,
        active: adminUsers.active,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      });

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: changingPassword ? "admin.password.change" : "admin.profile.update",
      entity: "admin_users",
      entityId: existing.id,
      outcome: "success",
      ipHash: guard.ipHash,
    });

    return noStoreJson({
      profile: updated,
      passwordChanged: changingPassword,
    });
  } catch {
    return noStoreJson({ error: "Failed to update admin profile" }, 500);
  }
}
