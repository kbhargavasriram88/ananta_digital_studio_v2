import { asc, desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  bookings,
  enquiries,
  galleryItems,
  offers,
  packages,
  products,
  services,
  studioSettings,
  testimonials,
} from "@/db/schema";
import { guardAdminRead } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;

  try {
    const db = getDb();
    const [
      settingsRows,
      serviceRows,
      productRows,
      packageRows,
      galleryRows,
      testimonialRows,
      offerRows,
      enquiryRows,
      bookingRows,
    ] = await Promise.all([
      db.select().from(studioSettings),
      db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
      db.select().from(packages).orderBy(asc(packages.sortOrder), asc(packages.id)),
      db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
      db.select().from(testimonials).orderBy(asc(testimonials.sortOrder), asc(testimonials.id)),
      db.select().from(offers).orderBy(desc(offers.id)),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
      db.select().from(bookings).orderBy(desc(bookings.eventDate), desc(bookings.id)),
    ]);

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "admin.export",
      entity: "backup",
      outcome: "success",
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: guard.actor.email,
      settings: settingsRows[0] ?? null,
      services: serviceRows,
      products: productRows,
      packages: packageRows,
      galleryItems: galleryRows,
      testimonials: testimonialRows,
      offers: offerRows,
      enquiries: enquiryRows,
      bookings: bookingRows,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="anantha-studio-export-${dateStr}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Export failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
