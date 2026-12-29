import { desc, eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProfileClient, type AdminActivityDTO, type AdminProfileDTO } from "@/components/admin/ProfileClient";
import { adminUsers, auditLogs } from "@/db/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const [actor, { lang, theme }] = await Promise.all([requireAdmin(), getUiPreferences()]);

  let profile: AdminProfileDTO = {
    id: actor.id,
    email: actor.email,
    name: actor.name,
    avatarUrl: "",
    role: actor.role,
    active: true,
    lastLoginAt: null,
    createdAt: new Date().toISOString(),
  };
  let recentLogs: AdminActivityDTO[] = [];

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [userRows, logRows] = await Promise.all([
      db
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
        .where(eq(adminUsers.email, actor.email))
        .limit(1),
      db
        .select({
          id: auditLogs.id,
          action: auditLogs.action,
          entity: auditLogs.entity,
          outcome: auditLogs.outcome,
          createdAt: auditLogs.createdAt,
        })
        .from(auditLogs)
        .where(eq(auditLogs.actorEmail, actor.email))
        .orderBy(desc(auditLogs.createdAt))
        .limit(8),
    ]);

    if (userRows[0]) {
      profile = {
        ...userRows[0],
        lastLoginAt: userRows[0].lastLoginAt ? userRows[0].lastLoginAt.toISOString() : null,
        createdAt: userRows[0].createdAt.toISOString(),
      };
    }

    recentLogs = logRows.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    }));
  }

  return (
    <AdminShell
      lang={lang}
      theme={theme}
      actorEmail={actor.email}
      actorName={profile.name}
      actorAvatarUrl={profile.avatarUrl}
      pageTitle={pickText(lang, "Admin profile", "అడ్మిన్ ప్రొఫైల్")}
    >
      <ProfileClient lang={lang} initialProfile={profile} recentLogs={recentLogs} />
    </AdminShell>
  );
}
