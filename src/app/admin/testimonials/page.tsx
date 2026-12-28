import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const fields: FieldDef[] = [
    { key: "clientNameEn", labelEn: "Client name (English)", labelTe: "కస్టమర్ పేరు (ఇంగ్లీష్)", type: "text" },
    { key: "clientNameTe", labelEn: "Client name (Telugu)", labelTe: "కస్టమర్ పేరు (తెలుగు)", type: "text" },
    { key: "quoteEn", labelEn: "Quote (English)", labelTe: "అభిప్రాయం (ఇంగ్లీష్)", type: "textarea", full: true },
    { key: "quoteTe", labelEn: "Quote (Telugu)", labelTe: "అభిప్రాయం (తెలుగు)", type: "textarea", full: true },
    { key: "rating", labelEn: "Rating (1-5)", labelTe: "రేటింగ్ (1-5)", type: "number", min: 1, max: 5 },
    { key: "sortOrder", labelEn: "Sort order", labelTe: "క్రమం", type: "number", min: 0, max: 1000 },
    { key: "published", labelEn: "Published on website", labelTe: "వెబ్‌సైట్‌లో ప్రచురించండి", type: "checkbox", full: true },
  ];

  const columns: ColumnDef[] = [
    { key: "clientNameEn", labelEn: "Client", labelTe: "కస్టమర్" },
    { key: "quoteEn", labelEn: "Review", labelTe: "అభిప్రాయం" },
    { key: "rating", labelEn: "Rating", labelTe: "రేటింగ్" },
    { key: "published", labelEn: "Visibility", labelTe: "ప్రచురణ", type: "boolean" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Testimonials", "అభిప్రాయాలు")}>
      <CrudManager
        lang={lang}
        titleEn="Testimonials"
        titleTe="అభిప్రాయాలు"
        descEn="Manage approved client reviews shown on Home and About pages."
        descTe="వెబ్‌సైట్‌లో కనిపించే కస్టమర్ అభిప్రాయాలను నిర్వహించండి."
        apiBase="/api/admin/testimonials"
        items={data.testimonials as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="published"
        filterOptions={[
          { value: "true", en: "Published", te: "ప్రచురితం" },
          { value: "false", en: "Hidden", te: "దాచబడింది" },
        ]}
        defaultValues={{
          clientNameEn: "",
          clientNameTe: "",
          quoteEn: "",
          quoteTe: "",
          rating: 5,
          sortOrder: 0,
          published: true,
        }}
      />
    </AdminShell>
  );
}
