import { AdminShell } from "@/components/admin/AdminShell";
import { BookingCalendarClient } from "@/components/admin/BookingCalendarClient";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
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
      pageTitle={pickText(lang, "Booking calendar", "బుకింగ్ క్యాలెండర్")}
    >
      <BookingCalendarClient lang={lang} bookings={data.bookings} enquiries={data.enquiries} />
    </AdminShell>
  );
}
