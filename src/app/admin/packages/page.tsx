import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";
import { SERVICE_KEY_ALLOWLIST } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const fields: FieldDef[] = [
    { key: "nameEn", labelEn: "Package name (English)", labelTe: "ప్యాకేజీ పేరు (ఇంగ్లీష్)", type: "text" },
    { key: "nameTe", labelEn: "Package name (Telugu)", labelTe: "ప్యాకేజీ పేరు (తెలుగు)", type: "text" },
    { key: "priceInr", labelEn: "Price (INR)", labelTe: "ధర (రూ.)", type: "number", min: 0, max: 10000000 },
    {
      key: "serviceKey",
      labelEn: "Service key",
      labelTe: "సేవ",
      type: "select",
      options: SERVICE_KEY_ALLOWLIST.map((s) => ({ value: s, en: s, te: s })),
    },
    { key: "featuresEn", labelEn: "Features (English, one per line)", labelTe: "వివరాలు (ఇంగ్లీష్, ఒక్కో లైన్)", type: "textarea", full: true },
    { key: "featuresTe", labelEn: "Features (Telugu, one per line)", labelTe: "వివరాలు (తెలుగు, ఒక్కో లైన్)", type: "textarea", full: true },
    {
      key: "rulesEn",
      labelEn: "Custom rules & conditions (English, one per line — optional, overrides studio defaults)",
      labelTe: "ప్రత్యేక నియమాలు & షరతులు (ఇంగ్లీష్, ఒక్కో లైన్ — ఐచ్ఛికం)",
      type: "textarea",
      full: true,
    },
    {
      key: "rulesTe",
      labelEn: "Custom rules & conditions (Telugu, one per line — optional, overrides studio defaults)",
      labelTe: "ప్రత్యేక నియమాలు & షరతులు (తెలుగు, ఒక్కో లైన్ — ఐచ్ఛికం)",
      type: "textarea",
      full: true,
    },
    { key: "sortOrder", labelEn: "Sort order", labelTe: "క్రమం", type: "number", min: 0, max: 1000 },
    { key: "featured", labelEn: "Highlight as popular package", labelTe: "ప్రత్యేక ప్యాకేజీగా చూపండి", type: "checkbox", full: true },
    { key: "published", labelEn: "Published on website", labelTe: "వెబ్‌సైట్‌లో ప్రచురించండి", type: "checkbox", full: true },
  ];

  const columns: ColumnDef[] = [
    { key: "nameEn", labelEn: "Package", labelTe: "ప్యాకేజీ" },
    { key: "priceInr", labelEn: "Price", labelTe: "ధర", type: "price" },
    { key: "serviceKey", labelEn: "Service", labelTe: "సేవ" },
    { key: "published", labelEn: "Visibility", labelTe: "ప్రచురణ", type: "boolean" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Packages", "ప్యాకేజీలు")}>
      <CrudManager
        lang={lang}
        titleEn="Packages & pricing"
        titleTe="ప్యాకేజీలు & ధరలు"
        descEn="Manage session and wedding coverage packages displayed on the website."
        descTe="వెబ్‌సైట్ ప్యాకేజీలు మరియు ధరలను నిర్వహించండి."
        apiBase="/api/admin/packages"
        items={data.packages as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="published"
        filterOptions={[
          { value: "true", en: "Published", te: "ప్రచురితం" },
          { value: "false", en: "Hidden", te: "దాచబడింది" },
        ]}
        defaultValues={{
          nameEn: "",
          nameTe: "",
          priceInr: 5000,
          serviceKey: "Wedding",
          featuresEn: "",
          featuresTe: "",
          rulesEn: "",
          rulesTe: "",
          sortOrder: 0,
          featured: false,
          published: true,
        }}
      />
    </AdminShell>
  );
}
