import { AdminShell } from "@/components/admin/AdminShell";
import { CrudManager, type AdminRecord, type ColumnDef, type FieldDef } from "@/components/admin/CrudManager";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";
import { BOOKING_STATUSES, PAYMENT_STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const fields: FieldDef[] = [
    { key: "customerName", labelEn: "Customer name", labelTe: "కస్టమర్ పేరు", type: "text" },
    { key: "phone", labelEn: "Phone", labelTe: "ఫోన్", type: "tel", required: false },
    { key: "serviceName", labelEn: "Service / package", labelTe: "సేవ / ప్యాకేజీ", type: "text" },
    { key: "eventDate", labelEn: "Event date", labelTe: "ఈవెంట్ తేదీ", type: "date" },
    { key: "location", labelEn: "Location", labelTe: "ప్రదేశం", type: "text", required: false },
    {
      key: "status",
      labelEn: "Booking status",
      labelTe: "బుకింగ్ స్థితి",
      type: "select",
      options: BOOKING_STATUSES.map((s) => ({ value: s, en: s, te: s })),
    },
    { key: "amountInr", labelEn: "Amount (INR)", labelTe: "మొత్తం (రూ.)", type: "number", min: 0, max: 10000000 },
    {
      key: "paymentStatus",
      labelEn: "Payment status",
      labelTe: "చెల్లింపు స్థితి",
      type: "select",
      options: PAYMENT_STATUSES.map((s) => ({ value: s, en: s, te: s })),
    },
    { key: "notes", labelEn: "Notes", labelTe: "గమనికలు", type: "textarea", full: true, required: false },
  ];

  const columns: ColumnDef[] = [
    { key: "referenceCode", labelEn: "Ref", labelTe: "రిఫరెన్స్" },
    { key: "customerName", labelEn: "Customer", labelTe: "కస్టమర్" },
    { key: "serviceName", labelEn: "Service", labelTe: "సేవ" },
    { key: "eventDate", labelEn: "Event date", labelTe: "తేదీ" },
    { key: "amountInr", labelEn: "Amount", labelTe: "మొత్తం", type: "price" },
    { key: "paymentStatus", labelEn: "Payment", labelTe: "చెల్లింపు", type: "status" },
    { key: "status", labelEn: "Status", labelTe: "స్థితి", type: "status" },
  ];

  return (
    <AdminShell lang={lang} theme={theme} actorEmail={actor.email} pageTitle={pickText(lang, "Bookings", "బుకింగ్స్")}>
      <CrudManager
        lang={lang}
        titleEn="Bookings"
        titleTe="బుకింగ్స్"
        descEn="Track shoots, custom print orders, booking statuses, and payment settlements."
        descTe="షూట్ షెడ్యూల్స్, బుకింగ్ స్థితులు మరియు చెల్లింపులను నిర్వహించండి."
        apiBase="/api/admin/bookings"
        items={data.bookings as unknown as AdminRecord[]}
        fields={fields}
        columns={columns}
        filterKey="status"
        filterOptions={BOOKING_STATUSES.map((s) => ({ value: s, en: s, te: s }))}
        defaultValues={{
          customerName: "",
          phone: "",
          serviceName: "Wedding photography",
          eventDate: new Date().toISOString().slice(0, 10),
          location: "",
          status: "Pending",
          amountInr: 0,
          paymentStatus: "Unpaid",
          notes: "",
        }}
      />
    </AdminShell>
  );
}
