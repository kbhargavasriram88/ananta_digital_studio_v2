import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";
import { ENQUIRY_STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const fields: FieldDef[] = [
    { key: "name", labelEn: "Customer name", labelTe: "కస్టమర్ పేరు", type: "text" },
    { key: "phone", labelEn: "Phone", labelTe: "ఫోన్", type: "tel" },
    { key: "email", labelEn: "Email", labelTe: "ఇమెయిల్", type: "email", required: false },
    { key: "serviceKey", labelEn: "Service", labelTe: "సేవ", type: "text" },
    { key: "productName", labelEn: "Product (optional)", labelTe: "ఉత్పత్తి", type: "text", required: false },
    { key: "eventDate", labelEn: "Event date", labelTe: "తేదీ", type: "date", required: false },
    { key: "location", labelEn: "Location", labelTe: "ప్రదేశం", type: "text", required: false },
    {
      key: "status",
      labelEn: "Status",
      labelTe: "స్థితి",
      type: "select",
      options: ENQUIRY_STATUSES.map((s) => ({ value: s, en: s, te: s })),
    },
    { key: "notes", labelEn: "Notes", labelTe: "గమనికలు", type: "textarea", full: true, required: false },
  ];

  const columns: ColumnDef[] = [
    { key: "referenceCode", labelEn: "Ref", labelTe: "రిఫరెన్స్" },
    { key: "name", labelEn: "Customer", labelTe: "కస్టమర్" },
    { key: "phone", labelEn: "Phone", labelTe: "ఫోన్" },
    { key: "serviceKey", labelEn: "Service", labelTe: "సేవ" },
    { key: "eventDate", labelEn: "Date", labelTe: "తేదీ" },
    { key: "status", labelEn: "Status", labelTe: "స్థితి", type: "status" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Enquiries", "విచారణలు")}>
      <CrudManager
        lang={lang}
        titleEn="Customer enquiries"
        titleTe="కస్టమర్ విచారణలు"
        descEn="Review incoming enquiries, update status, and convert them into bookings."
        descTe="వచ్చిన విచారణలను సమీక్షించి బుకింగ్స్‌గా మార్చండి."
        apiBase="/api/admin/enquiries"
        items={data.enquiries as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="status"
        filterOptions={ENQUIRY_STATUSES.map((s) => ({ value: s, en: s, te: s }))}
        allowConvert
        defaultValues={{
          name: "",
          phone: "",
          email: "",
          serviceKey: "Wedding",
          productName: "",
          eventDate: "",
          location: "",
          status: "New",
          notes: "",
        }}
      />
    </AdminShell>
  );
}
