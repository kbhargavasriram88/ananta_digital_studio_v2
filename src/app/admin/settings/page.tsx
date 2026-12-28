import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  return (
    <AdminShell
      lang={lang}
      theme={theme}
      actorEmail={actor.email}
      pageTitle={pickText(lang, "Settings & UPI QR", "సెట్టింగ్స్ & UPI QR")}
    >
      <SettingsForm lang={lang} initial={data.settings} />
    </AdminShell>
  );
}
