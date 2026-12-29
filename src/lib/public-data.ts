import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import {
  galleryItems,
  offers,
  packages,
  products,
  services,
  studioSettings,
  testimonials,
} from "@/db/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import {
  DEFAULT_GALLERY,
  DEFAULT_PACKAGES,
  DEFAULT_PRODUCTS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_TESTIMONIALS,
  type PublicGalleryDTO,
  type PublicOfferDTO,
  type PublicPackageDTO,
  type PublicProductDTO,
  type PublicServiceDTO,
  type PublicSettingsDTO,
  type PublicTestimonialDTO,
} from "@/lib/default-catalog";

export type PublicCatalog = {
  settings: PublicSettingsDTO;
  services: PublicServiceDTO[];
  products: PublicProductDTO[];
  packages: PublicPackageDTO[];
  gallery: PublicGalleryDTO[];
  testimonials: PublicTestimonialDTO[];
  offers: PublicOfferDTO[];
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getPublicCatalog(): Promise<PublicCatalog> {
  if (!isDatabaseConfigured()) {
    return {
      settings: DEFAULT_SETTINGS,
      services: DEFAULT_SERVICES,
      products: DEFAULT_PRODUCTS,
      packages: DEFAULT_PACKAGES,
      gallery: DEFAULT_GALLERY,
      testimonials: DEFAULT_TESTIMONIALS,
      offers: [],
    };
  }

  try {
    const db = getDb();
    const [
      settingsRow,
      serviceRows,
      productRows,
      packageRows,
      galleryRows,
      testimonialRows,
      offerRows,
    ] = await Promise.all([
      db.select().from(studioSettings).where(eq(studioSettings.id, 1)).limit(1),
      db
        .select({
          id: services.id,
          slugKey: services.slugKey,
          nameEn: services.nameEn,
          nameTe: services.nameTe,
          descriptionEn: services.descriptionEn,
          descriptionTe: services.descriptionTe,
          samplePhoto: services.samplePhoto,
          imageUrl: services.imageUrl,
        })
        .from(services)
        .where(eq(services.published, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select({
          id: products.id,
          nameEn: products.nameEn,
          nameTe: products.nameTe,
          category: products.category,
          sizesEn: products.sizesEn,
          sizesTe: products.sizesTe,
          priceInr: products.priceInr,
          descriptionEn: products.descriptionEn,
          descriptionTe: products.descriptionTe,
          samplePhoto: products.samplePhoto,
          imageUrl: products.imageUrl,
        })
        .from(products)
        .where(eq(products.published, true))
        .orderBy(asc(products.sortOrder), asc(products.id)),
      db
        .select({
          id: packages.id,
          nameEn: packages.nameEn,
          nameTe: packages.nameTe,
          priceInr: packages.priceInr,
          featuresEn: packages.featuresEn,
          featuresTe: packages.featuresTe,
          rulesEn: packages.rulesEn,
          rulesTe: packages.rulesTe,
          serviceKey: packages.serviceKey,
          featured: packages.featured,
        })
        .from(packages)
        .where(eq(packages.published, true))
        .orderBy(asc(packages.sortOrder), asc(packages.id)),
      db
        .select({
          id: galleryItems.id,
          titleEn: galleryItems.titleEn,
          titleTe: galleryItems.titleTe,
          category: galleryItems.category,
          mediaType: galleryItems.mediaType,
          samplePhoto: galleryItems.samplePhoto,
          imageUrl: galleryItems.imageUrl,
          videoUrl: galleryItems.videoUrl,
        })
        .from(galleryItems)
        .where(eq(galleryItems.published, true))
        .orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
      db
        .select({
          id: testimonials.id,
          clientNameEn: testimonials.clientNameEn,
          clientNameTe: testimonials.clientNameTe,
          quoteEn: testimonials.quoteEn,
          quoteTe: testimonials.quoteTe,
          rating: testimonials.rating,
        })
        .from(testimonials)
        .where(eq(testimonials.published, true))
        .orderBy(asc(testimonials.sortOrder), asc(testimonials.id)),
      db
        .select({
          id: offers.id,
          titleEn: offers.titleEn,
          titleTe: offers.titleTe,
          descriptionEn: offers.descriptionEn,
          descriptionTe: offers.descriptionTe,
          discountPercent: offers.discountPercent,
          couponCode: offers.couponCode,
          expiryDate: offers.expiryDate,
        })
        .from(offers)
        .where(eq(offers.published, true))
        .orderBy(desc(offers.id)),
    ]);

    const today = todayIso();
    const s = settingsRow[0];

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
      services: serviceRows.length ? serviceRows : DEFAULT_SERVICES,
      products: productRows.length ? productRows : DEFAULT_PRODUCTS,
      packages: packageRows.length ? packageRows : DEFAULT_PACKAGES,
      gallery: galleryRows.length
        ? galleryRows.map((g) => ({
            ...g,
            mediaType: g.mediaType === "video" ? "video" : "photo",
          }))
        : DEFAULT_GALLERY,
      testimonials: testimonialRows.length ? testimonialRows : DEFAULT_TESTIMONIALS,
      offers: offerRows.filter((o) => !o.expiryDate || o.expiryDate >= today),
    };
  } catch {
    return {
      settings: DEFAULT_SETTINGS,
      services: DEFAULT_SERVICES,
      products: DEFAULT_PRODUCTS,
      packages: DEFAULT_PACKAGES,
      gallery: DEFAULT_GALLERY,
      testimonials: DEFAULT_TESTIMONIALS,
      offers: [],
    };
  }
}
