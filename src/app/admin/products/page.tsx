import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText, PRODUCT_CATEGORY_LABELS } from "@/lib/i18n";
import { SAMPLE_PHOTOS } from "@/lib/media-security";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";
import { PRODUCT_CATEGORIES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const photoOpts = Object.keys(SAMPLE_PHOTOS).map((k) => ({ value: k, en: k, te: k }));
  const catOpts = PRODUCT_CATEGORIES.map((c) => {
    const pair = PRODUCT_CATEGORY_LABELS[c] ?? [c, c];
    return { value: c, en: pair[0], te: pair[1] };
  });

  const fields: FieldDef[] = [
    { key: "nameEn", labelEn: "Product name (English)", labelTe: "పేరు (ఇంగ్లీష్)", type: "text" },
    { key: "nameTe", labelEn: "Product name (Telugu)", labelTe: "పేరు (తెలుగు)", type: "text" },
    { key: "category", labelEn: "Category", labelTe: "వర్గం", type: "select", options: catOpts },
    { key: "priceInr", labelEn: "Starting price (INR)", labelTe: "ప్రారంభ ధర (రూ.)", type: "number", min: 0, max: 10000000 },
    { key: "sizesEn", labelEn: "Sizes (English)", labelTe: "సైజులు (ఇంగ్లీష్)", type: "text", required: false },
    { key: "sizesTe", labelEn: "Sizes (Telugu)", labelTe: "సైజులు (తెలుగు)", type: "text", required: false },
    { key: "descriptionEn", labelEn: "Description (English)", labelTe: "వివరణ (ఇంగ్లీష్)", type: "textarea", full: true },
    { key: "descriptionTe", labelEn: "Description (Telugu)", labelTe: "వివరణ (తెలుగు)", type: "textarea", full: true },
    { key: "samplePhoto", labelEn: "Fallback sample photo", labelTe: "నమూనా చిత్రం", type: "select", options: photoOpts },
    {
      key: "imageUrl",
      labelEn: "Cloudinary / HTTPS image link",
      labelTe: "బాహ్య ఫోటో లింక్",
      type: "url",
      required: false,
      hintEn: "Upload via Cloudinary or paste an HTTPS / Google Drive link.",
      hintTe: "Cloudinary లో అప్‌లోడ్ చేయండి లేదా HTTPS లింక్ ఇవ్వండి.",
    },
    { key: "sortOrder", labelEn: "Sort order", labelTe: "క్రమం", type: "number", min: 0, max: 1000 },
    { key: "published", labelEn: "Published on website", labelTe: "వెబ్‌సైట్‌లో ప్రచురించండి", type: "checkbox", full: true },
  ];

  const columns: ColumnDef[] = [
    { key: "nameEn", labelEn: "Product", labelTe: "ఉత్పత్తి", type: "thumb" },
    { key: "category", labelEn: "Category", labelTe: "వర్గం" },
    { key: "sizesEn", labelEn: "Sizes", labelTe: "సైజులు" },
    { key: "priceInr", labelEn: "Starting price", labelTe: "ప్రారంభ ధర", type: "price" },
    { key: "published", labelEn: "Visibility", labelTe: "ప్రచురణ", type: "boolean" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Products & flex", "ఉత్పత్తులు & ఫ్లెక్స్")}>
      <CrudManager
        lang={lang}
        titleEn="Products & flex banners"
        titleTe="ఉత్పత్తులు & ఫ్లెక్స్ బ్యానర్లు"
        descEn="Manage photo frames, laminations, flex banners, albums, and custom gifts."
        descTe="ఫోటో ఫ్రేమ్స్, లామినేషన్లు, ఫ్లెక్స్ బ్యానర్లు మరియు గిఫ్ట్‌లను నిర్వహించండి."
        apiBase="/api/admin/products"
        items={data.products as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="category"
        filterOptions={catOpts}
        cloudinaryFolder="anantha-studio/products"
        defaultValues={{
          nameEn: "",
          nameTe: "",
          category: "frames",
          priceInr: 450,
          sizesEn: "",
          sizesTe: "",
          descriptionEn: "",
          descriptionTe: "",
          samplePhoto: "frames",
          imageUrl: "",
          sortOrder: 0,
          published: true,
        }}
      />
    </AdminShell>
  );
}
