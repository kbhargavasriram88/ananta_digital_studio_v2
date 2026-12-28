import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { GALLERY_CATEGORY_LABELS, pickText } from "@/lib/i18n";
import { SAMPLE_PHOTOS } from "@/lib/media-security";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";
import { GALLERY_CATEGORIES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const photoOpts = Object.keys(SAMPLE_PHOTOS).map((k) => ({ value: k, en: k, te: k }));
  const catOpts = GALLERY_CATEGORIES.map((c) => {
    const pair = GALLERY_CATEGORY_LABELS[c] ?? [c, c];
    return { value: c, en: pair[0], te: pair[1] };
  });

  const fields: FieldDef[] = [
    { key: "titleEn", labelEn: "Title (English)", labelTe: "శీర్షిక (ఇంగ్లీష్)", type: "text" },
    { key: "titleTe", labelEn: "Title (Telugu)", labelTe: "శీర్షిక (తెలుగు)", type: "text" },
    {
      key: "mediaType",
      labelEn: "Media type",
      labelTe: "మీడియా రకం",
      type: "select",
      options: [
        { value: "photo", en: "Photo", te: "ఫోటో" },
        { value: "video", en: "Video", te: "వీడియో" },
      ],
    },
    { key: "category", labelEn: "Category", labelTe: "వర్గం", type: "select", options: catOpts },
    { key: "samplePhoto", labelEn: "Fallback sample photo", labelTe: "నమూనా చిత్రం", type: "select", options: photoOpts },
    { key: "sortOrder", labelEn: "Sort order", labelTe: "క్రమం", type: "number", min: 0, max: 1000 },
    {
      key: "imageUrl",
      labelEn: "Cloudinary / HTTPS image link",
      labelTe: "బాహ్య ఫోటో లింక్",
      type: "url",
      full: true,
      required: false,
      hintEn: "Upload via Cloudinary above or paste an HTTPS / Google Drive link.",
      hintTe: "పై బటన్‌తో అప్‌లోడ్ చేయండి లేదా HTTPS / Google Drive లింక్ ఇవ్వండి.",
    },
    {
      key: "videoUrl",
      labelEn: "Video link (YouTube / Vimeo / Drive / MP4 / Instagram)",
      labelTe: "వీడియో లింక్",
      type: "url",
      full: true,
      required: false,
      hintEn: "Required for Video items. Only HTTPS links are permitted.",
      hintTe: "వీడియో రకానికి అవసరం. HTTPS లింక్స్ మాత్రమే అనుమతించబడతాయి.",
    },
    { key: "published", labelEn: "Published on website", labelTe: "వెబ్‌సైట్‌లో ప్రచురించండి", type: "checkbox", full: true },
  ];

  const columns: ColumnDef[] = [
    { key: "titleEn", labelEn: "Title", labelTe: "శీర్షిక" },
    { key: "category", labelEn: "Category", labelTe: "వర్గం" },
    { key: "published", labelEn: "Visibility", labelTe: "ప్రచురణ", type: "boolean" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Gallery", "గ్యాలరీ")}>
      <CrudManager
        lang={lang}
        titleEn="Gallery"
        titleTe="గ్యాలరీ"
        descEn="Publish portfolio photos via Cloudinary or external links and embed YouTube, Vimeo, or Drive video reels."
        descTe="Cloudinary లేదా బాహ్య లింక్స్ ద్వారా ఫోటోలు మరియు వీడియో రీల్స్‌ను ప్రచురించండి."
        apiBase="/api/admin/gallery"
        items={data.gallery as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="category"
        filterOptions={catOpts}
        cloudinaryFolder="anantha-studio/gallery"
        isGallery
        defaultValues={{
          titleEn: "",
          titleTe: "",
          mediaType: "photo",
          category: "wedding",
          samplePhoto: "wedding",
          sortOrder: 0,
          imageUrl: "",
          videoUrl: "",
          published: true,
        }}
      />
    </AdminShell>
  );
}
