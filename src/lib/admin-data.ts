import "server-only";
import { asc, desc, eq } from "drizzle-orm";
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
import { DEFAULT_SETTINGS } from "@/lib/default-catalog";
import { getDb, isDatabaseConfigured } from "@/lib/db";

export async function loadAdminSnapshot() {
  if (!isDatabaseConfigured()) {
    return {
      settings: DEFAULT_SETTINGS,
      services: [],
      products: [],
      packages: [],
      gallery: [],
      testimonials: [],
      offers: [],
      enquiries: [],
      bookings: [],
    };
  }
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
    db.select().from(studioSettings).where(eq(studioSettings.id, 1)).limit(1),
    db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
    db.select().from(packages).orderBy(asc(packages.sortOrder), asc(packages.id)),
    db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
    db.select().from(testimonials).orderBy(asc(testimonials.sortOrder), asc(testimonials.id)),
    db.select().from(offers).orderBy(desc(offers.id)),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
    db.select().from(bookings).orderBy(desc(bookings.eventDate), desc(bookings.id)),
  ]);

  const s = settingsRows[0];

  return {
    settings: s
      ? {
          studioName: s.studioName,
          locationEn: s.locationEn,
          locationTe: s.locationTe,
          whatsappNumber: s.whatsappNumber,
          phoneDisplay: s.phoneDisplay,
          email: s.email,
          instagramUrl: s.instagramUrl,
          hoursEn: s.hoursEn,
          hoursTe: s.hoursTe,
          headlineEn: s.headlineEn,
          headlineTe: s.headlineTe,
          upiId: s.upiId,
          upiPayeeName: s.upiPayeeName,
          upiQrImageUrl: s.upiQrImageUrl,
          upiQrEnabled: s.upiQrEnabled,
          googleMapsEmbedUrl: s.googleMapsEmbedUrl,
          googleMapsLinkUrl: s.googleMapsLinkUrl,
          googleMapsEnabled: s.googleMapsEnabled,
          packageRulesEn: s.packageRulesEn,
          packageRulesTe: s.packageRulesTe,
          packageRulesEnabled: s.packageRulesEnabled,
        }
      : DEFAULT_SETTINGS,
    services: serviceRows,
    products: productRows,
    packages: packageRows,
    gallery: galleryRows,
    testimonials: testimonialRows,
    offers: offerRows,
    enquiries: enquiryRows,
    bookings: bookingRows,
  };
}
