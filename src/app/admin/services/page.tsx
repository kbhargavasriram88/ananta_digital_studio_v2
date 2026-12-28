import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { SAMPLE_PHOTOS } from "@/lib/media-security";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const photoOpts = Object.keys(SAMPLE_PHOTOS).map((k) => ({ value: k, en: k, te: k }));

  const fields: FieldDef[] = [
    { key: "slugKey", labelEn: "Service key", labelTe: "సేవ కీ", type: "text" },
    { key: "sortOrder", labelEn: "Sort order", labelTe: "క్రమం", type: "number", min: 0, max: 1000 },
    { key: "nameEn", labelEn: "Name (English)", labelTe: "పేరు (ఇంగ్లీష్)", type: "text" },
    { key: "nameTe", labelEn: "Name (Telugu)", labelTe: "పేరు (తెలుగు)", type: "text" },
    { key: "descriptionEn", labelEn: "Description (English)", labelTe: "వివరణ (ఇంగ్లీష్)", type: "textarea", full: true },
    { key: "descriptionTe", labelEn: "Description (Telugu)", labelTe: "వివరణ (తెలుగు)", type: "textarea", full: true },
    { key: "samplePhoto", labelEn: "Fallback sample photo", labelTe: "నమూనా చిత్రం", type: "select", options: photoOpts },
    {
      key: "imageUrl",
      labelEn: "Cloudinary / HTTPS image link",
      labelTe: "బాహ్య ఫోటో లింక్",
      type: "url",
      required: false,
      hintEn: "Upload via Cloudinary above or paste an HTTPS / Google Drive link.",
      hintTe: "పై బటన్‌తో Cloudinary లో అప్‌లోడ్ చేయండి లేదా HTTPS లింక్ ఇవ్వండి.",
    },
    { key: "published", labelEn: "Published on website", labelTe: "వెబ్‌సైట్‌లో ప్రచురించండి", type: "checkbox", full: true },
  ];

  const columns: ColumnDef[] = [
    { key: "nameEn", labelEn: "Service", labelTe: "సేవ", type: "thumb" },
    { key: "slugKey", labelEn: "Key", labelTe: "కీ" },
    { key: "published", labelEn: "Visibility", labelTe: "ప్రచురణ", type: "boolean" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Services", "సేవలు")}>
      <CrudManager
        lang={lang}
        titleEn="Services"
        titleTe="సేవలు"
        descEn="Manage public photography, video, framing, and flex printing service categories."
        descTe="ఫోటోగ్రఫీ, వీడియో, ఫ్రేమింగ్ మరియు ఫ్లెక్స్ సేవలను నిర్వహించండి."
        apiBase="/api/admin/services"
        items={data.services as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="published"
        filterOptions={[
          { value: "true", en: "Published", te: "ప్రచురితం" },
          { value: "false", en: "Hidden", te: "దాచబడింది" },
        ]}
        cloudinaryFolder="anantha-studio/services"
        defaultValues={{
          slugKey: "",
          sortOrder: 0,
          nameEn: "",
          nameTe: "",
          descriptionEn: "",
          descriptionTe: "",
          samplePhoto: "wedding",
          imageUrl: "",
          published: true,
        }}
      />
    </AdminShell>
  );
}
