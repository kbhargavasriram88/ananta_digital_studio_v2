import { z } from "zod";
import {
  normalizeGoogleMapsEmbedUrl,
  normalizeImageUrl,
  parseVideoUrl,
  SAMPLE_PHOTOS,
  safeHttpsLink,
} from "@/lib/media-security";

export const SERVICE_KEY_ALLOWLIST = [
  "Wedding",
  "Pre-wedding",
  "Cinematic film",
  "Events",
  "Portrait",
  "Albums",
  "Flex banners",
  "Photo frames",
  "Photo lamination",
  "Other",
] as const;

export const ENQUIRY_STATUSES = ["New", "Contacted", "Converted", "Closed"] as const;
export const BOOKING_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"] as const;
export const PAYMENT_STATUSES = ["Unpaid", "Advance Paid", "Paid", "Refunded"] as const;
export const PRODUCT_CATEGORIES = ["frames", "lamination", "flex", "albums", "gifts"] as const;
export const GALLERY_CATEGORIES = ["wedding", "engagement", "events", "portrait", "studio", "videos"] as const;
export const MEDIA_TYPES = ["photo", "video"] as const;

const samplePhotoKeys = Object.keys(SAMPLE_PHOTOS) as [keyof typeof SAMPLE_PHOTOS, ...(keyof typeof SAMPLE_PHOTOS)[]];

const safeOptionalImageSchema = z
  .string()
  .max(500)
  .default("")
  .transform((val, ctx) => {
    const normalized = normalizeImageUrl(val);
    if (normalized === null) {
      ctx.addIssue({
        code: "custom",
        message: "Image URL must be a valid HTTPS URL or Google Drive share link",
      });
      return z.NEVER;
    }
    return normalized;
  });

const safeOptionalVideoSchema = z
  .string()
  .max(500)
  .default("")
  .transform((val, ctx) => {
    const trimmed = val.trim();
    if (!trimmed) return "";
    const parsed = parseVideoUrl(trimmed);
    if (!parsed) {
      ctx.addIssue({
        code: "custom",
        message: "Video URL must be a valid HTTPS YouTube, Vimeo, Google Drive, MP4, or Instagram link",
      });
      return z.NEVER;
    }
    return parsed.openUrl;
  });

const safeOptionalGoogleMapsEmbedSchema = z
  .string()
  .max(1500)
  .default("")
  .transform((val, ctx) => {
    const normalized = normalizeGoogleMapsEmbedUrl(val);
    if (normalized === null) {
      ctx.addIssue({
        code: "custom",
        message: "Google Maps embed must be a valid HTTPS Google Maps embed URL or iframe snippet",
      });
      return z.NEVER;
    }
    return normalized;
  });

const safeOptionalHttpsLinkSchema = z
  .string()
  .trim()
  .max(500)
  .default("")
  .transform((val, ctx) => {
    if (!val) return "";
    const safe = safeHttpsLink(val);
    if (!safe) {
      ctx.addIssue({
        code: "custom",
        message: "URL must start with https://",
      });
      return z.NEVER;
    }
    return safe;
  });

const optionalDateString = z
  .string()
  .max(20)
  .default("")
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid YYYY-MM-DD date");

export const publicEnquirySchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(100),
    phone: z
      .string()
      .trim()
      .min(7, "Valid contact number is required")
      .max(25)
      .regex(/^[+\d\s()-]{7,25}$/, "Enter a valid phone number"),
    email: z.string().trim().max(120).email().or(z.literal("")).default(""),
    serviceKey: z.enum(SERVICE_KEY_ALLOWLIST),
    productName: z.string().trim().max(120).default(""),
    eventDate: optionalDateString,
    location: z.string().trim().max(120).default(""),
    notes: z.string().trim().max(1500).default(""),
    website: z.string().max(0, "Invalid submission").default(""),
    turnstileToken: z.string().max(2048).optional().default(""),
  })
  .strict();

export const adminEnquiryCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(25),
    email: z.string().trim().max(120).email().or(z.literal("")).default(""),
    serviceKey: z.string().trim().min(2).max(80),
    productName: z.string().trim().max(120).default(""),
    eventDate: optionalDateString,
    location: z.string().trim().max(120).default(""),
    notes: z.string().trim().max(1500).default(""),
    status: z.enum(ENQUIRY_STATUSES).default("New"),
  })
  .strict();

export const adminEnquiryUpdateSchema = adminEnquiryCreateSchema.partial().strict();

export const bookingCreateSchema = z
  .object({
    customerName: z.string().trim().min(2).max(100),
    phone: z.string().trim().max(25).default(""),
    serviceName: z.string().trim().min(2).max(120),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid event date (YYYY-MM-DD) is required"),
    location: z.string().trim().max(120).default(""),
    notes: z.string().trim().max(1500).default(""),
    status: z.enum(BOOKING_STATUSES).default("Pending"),
    amountInr: z.coerce.number().int().min(0).max(10_000_000).default(0),
    paymentStatus: z.enum(PAYMENT_STATUSES).default("Unpaid"),
  })
  .strict();

export const bookingUpdateSchema = bookingCreateSchema.partial().strict();

export const serviceInputSchema = z
  .object({
    slugKey: z.string().trim().min(2).max(60),
    nameEn: z.string().trim().min(2).max(120),
    nameTe: z.string().trim().min(1).max(160),
    descriptionEn: z.string().trim().min(2).max(1500),
    descriptionTe: z.string().trim().min(1).max(1500),
    samplePhoto: z.enum(samplePhotoKeys).default("wedding"),
    imageUrl: safeOptionalImageSchema,
    published: z.boolean().default(true),
    sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const productInputSchema = z
  .object({
    nameEn: z.string().trim().min(2).max(120),
    nameTe: z.string().trim().min(1).max(160),
    category: z.enum(PRODUCT_CATEGORIES),
    sizesEn: z.string().trim().max(120).default(""),
    sizesTe: z.string().trim().max(160).default(""),
    priceInr: z.coerce.number().int().min(0).max(10_000_000),
    descriptionEn: z.string().trim().min(2).max(1500),
    descriptionTe: z.string().trim().min(1).max(1500),
    samplePhoto: z.enum(samplePhotoKeys).default("frames"),
    imageUrl: safeOptionalImageSchema,
    published: z.boolean().default(true),
    sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const packageInputSchema = z
  .object({
    nameEn: z.string().trim().min(2).max(120),
    nameTe: z.string().trim().min(1).max(160),
    priceInr: z.coerce.number().int().min(0).max(10_000_000),
    featuresEn: z.string().trim().min(2).max(1500),
    featuresTe: z.string().trim().min(1).max(1500),
    rulesEn: z.string().trim().max(3000).default(""),
    rulesTe: z.string().trim().max(3000).default(""),
    serviceKey: z.string().trim().min(2).max(80).default("Wedding"),
    featured: z.boolean().default(false),
    published: z.boolean().default(true),
    sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const galleryInputSchema = z
  .object({
    titleEn: z.string().trim().min(2).max(120),
    titleTe: z.string().trim().min(1).max(160),
    category: z.enum(GALLERY_CATEGORIES),
    mediaType: z.enum(MEDIA_TYPES).default("photo"),
    samplePhoto: z.enum(samplePhotoKeys).default("wedding"),
    imageUrl: safeOptionalImageSchema,
    videoUrl: safeOptionalVideoSchema,
    published: z.boolean().default(true),
    sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.mediaType === "video" && !data.videoUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["videoUrl"],
        message: "Video URL is required when mediaType is video",
      });
    }
  });

export const testimonialInputSchema = z
  .object({
    clientNameEn: z.string().trim().min(2).max(100),
    clientNameTe: z.string().trim().min(1).max(140),
    quoteEn: z.string().trim().min(2).max(800),
    quoteTe: z.string().trim().min(1).max(1000),
    rating: z.coerce.number().int().min(1).max(5).default(5),
    published: z.boolean().default(true),
    sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const offerInputSchema = z
  .object({
    titleEn: z.string().trim().min(2).max(120),
    titleTe: z.string().trim().min(1).max(160),
    descriptionEn: z.string().trim().min(2).max(800),
    descriptionTe: z.string().trim().min(1).max(1000),
    discountPercent: z.coerce.number().int().min(1).max(100),
    couponCode: z.string().trim().max(40).default(""),
    expiryDate: optionalDateString,
    published: z.boolean().default(false),
  })
  .strict();

export const settingsInputSchema = z
  .object({
    studioName: z.string().trim().min(2).max(120),
    locationEn: z.string().trim().min(2).max(160),
    locationTe: z.string().trim().min(1).max(200),
    whatsappNumber: z.string().trim().regex(/^\d{8,15}$/, "Enter digits only (8-15 digits, e.g. 919441974711)"),
    phoneDisplay: z.string().trim().min(6).max(30),
    email: z.string().trim().email().max(120),
    instagramUrl: z
      .string()
      .trim()
      .max(300)
      .transform((val, ctx) => {
        if (!val) return "";
        const safe = safeHttpsLink(val);
        if (!safe) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Instagram URL must start with https://" });
          return z.NEVER;
        }
        return safe;
      }),
    hoursEn: z.string().trim().min(2).max(160),
    hoursTe: z.string().trim().min(1).max(200),
    headlineEn: z.string().trim().min(2).max(160),
    headlineTe: z.string().trim().min(1).max(200),
    upiId: z
      .string()
      .trim()
      .max(80)
      .refine((v) => v === "" || /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9.-]{2,32}$/.test(v), "Invalid UPI ID format")
      .default(""),
    upiPayeeName: z.string().trim().max(100).default("Anantha Digital Studio"),
    upiQrImageUrl: safeOptionalImageSchema,
    upiQrEnabled: z.boolean().default(false),
    googleMapsEmbedUrl: safeOptionalGoogleMapsEmbedSchema,
    googleMapsLinkUrl: safeOptionalHttpsLinkSchema,
    googleMapsEnabled: z.boolean().default(true),
    packageRulesEn: z.string().trim().max(3000).default(""),
    packageRulesTe: z.string().trim().max(3000).default(""),
    packageRulesEnabled: z.boolean().default(true),
  })
  .strict();

export const uploadSignatureSchema = z
  .object({
    folder: z.enum([
      "anantha-studio/gallery",
      "anantha-studio/products",
      "anantha-studio/services",
      "anantha-studio/upi-qr",
      "anantha-studio/avatars",
    ]),
    mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
    fileSizeBytes: z.coerce.number().int().min(1).max(5 * 1024 * 1024),
  })
  .strict();

export const cashfreeOrderSchema = z
  .object({
    bookingId: z.coerce.number().int().positive(),
    packageId: z.coerce.number().int().positive().optional(),
  })
  .strict();
