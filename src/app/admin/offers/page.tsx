import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const fields: FieldDef[] = [
    { key: "titleEn", labelEn: "Offer title (English)", labelTe: "ఆఫర్ పేరు (ఇంగ్లీష్)", type: "text" },
    { key: "titleTe", labelEn: "Offer title (Telugu)", labelTe: "ఆఫర్ పేరు (తెలుగు)", type: "text" },
    { key: "descriptionEn", labelEn: "Description (English)", labelTe: "వివరణ (ఇంగ్లీష్)", type: "textarea", full: true },
    { key: "descriptionTe", labelEn: "Description (Telugu)", labelTe: "వివరణ (తెలుగు)", type: "textarea", full: true },
    { key: "discountPercent", labelEn: "Discount (%)", labelTe: "తగ్గింపు (%)", type: "number", min: 1, max: 100 },
    { key: "couponCode", labelEn: "Coupon code", labelTe: "కూపన్ కోడ్", type: "text", required: false },
    { key: "expiryDate", labelEn: "Expiry date", labelTe: "గడువు తేదీ", type: "date", required: false },
    { key: "published", labelEn: "Published on website", labelTe: "వెబ్‌సైట్‌లో ప్రచురించండి", type: "checkbox", full: true },
  ];

  const columns: ColumnDef[] = [
    { key: "titleEn", labelEn: "Offer", labelTe: "ఆఫర్" },
    { key: "discountPercent", labelEn: "Discount %", labelTe: "తగ్గింపు %" },
    { key: "couponCode", labelEn: "Code", labelTe: "కోడ్" },
    { key: "expiryDate", labelEn: "Expiry", labelTe: "గడువు" },
    { key: "published", labelEn: "Visibility", labelTe: "ప్రచురణ", type: "boolean" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Offers", "ఆఫర్లు")}>
      <CrudManager
        lang={lang}
        titleEn="Offers & discounts"
        titleTe="ఆఫర్లు & తగ్గింపులు"
        descEn="Publish seasonal studio discounts and coupon codes."
        descTe="స్టూడియో ప్రత్యేక ఆఫర్లు మరియు కూపన్ కోడ్‌లను నిర్వహించండి."
        apiBase="/api/admin/offers"
        items={data.offers as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="published"
        filterOptions={[
          { value: "true", en: "Published", te: "ప్రచురితం" },
          { value: "false", en: "Hidden", te: "దాచబడింది" },
        ]}
        defaultValues={{
          titleEn: "",
          titleTe: "",
          descriptionEn: "",
          descriptionTe: "",
          discountPercent: 10,
          couponCode: "",
          expiryDate: "",
          published: false,
        }}
      />
    </AdminShell>
  );
}
