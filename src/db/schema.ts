import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("owner"),
  active: boolean("active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const studioSettings = pgTable("studio_settings", {
  id: integer("id").primaryKey().default(1),
  studioName: text("studio_name").notNull(),
  locationEn: text("location_en").notNull(),
  locationTe: text("location_te").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  phoneDisplay: text("phone_display").notNull(),
  email: text("email").notNull(),
  instagramUrl: text("instagram_url").notNull(),
  hoursEn: text("hours_en").notNull(),
  hoursTe: text("hours_te").notNull(),
  headlineEn: text("headline_en").notNull(),
  headlineTe: text("headline_te").notNull(),
  upiId: text("upi_id").notNull().default(""),
  upiPayeeName: text("upi_payee_name").notNull().default("Anantha Digital Studio"),
  upiQrImageUrl: text("upi_qr_image_url").notNull().default(""),
  upiQrEnabled: boolean("upi_qr_enabled").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  slugKey: text("slug_key").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameTe: text("name_te").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionTe: text("description_te").notNull(),
  samplePhoto: text("sample_photo").notNull().default("wedding"),
  imageUrl: text("image_url").notNull().default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameTe: text("name_te").notNull(),
  category: text("category").notNull(),
  sizesEn: text("sizes_en").notNull().default(""),
  sizesTe: text("sizes_te").notNull().default(""),
  priceInr: integer("price_inr").notNull().default(0),
  descriptionEn: text("description_en").notNull(),
  descriptionTe: text("description_te").notNull(),
  samplePhoto: text("sample_photo").notNull().default("frames"),
  imageUrl: text("image_url").notNull().default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const packages = pgTable("packages", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameTe: text("name_te").notNull(),
  priceInr: integer("price_inr").notNull(),
  featuresEn: text("features_en").notNull(),
  featuresTe: text("features_te").notNull(),
  serviceKey: text("service_key").notNull().default("Wedding"),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull(),
  titleTe: text("title_te").notNull(),
  category: text("category").notNull(),
  mediaType: text("media_type").notNull().default("photo"),
  samplePhoto: text("sample_photo").notNull().default("wedding"),
  imageUrl: text("image_url").notNull().default(""),
  videoUrl: text("video_url").notNull().default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientNameEn: text("client_name_en").notNull(),
  clientNameTe: text("client_name_te").notNull(),
  quoteEn: text("quote_en").notNull(),
  quoteTe: text("quote_te").notNull(),
  rating: integer("rating").notNull().default(5),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull(),
  titleTe: text("title_te").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionTe: text("description_te").notNull(),
  discountPercent: integer("discount_percent").notNull(),
  couponCode: text("coupon_code").notNull().default(""),
  expiryDate: text("expiry_date").notNull().default(""),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  referenceCode: text("reference_code").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull().default(""),
  serviceKey: text("service_key").notNull(),
  productName: text("product_name").notNull().default(""),
  eventDate: text("event_date").notNull().default(""),
  location: text("location").notNull().default(""),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("New"),
  sourceIpHash: text("source_ip_hash").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  referenceCode: text("reference_code").notNull().unique(),
  enquiryId: integer("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull().default(""),
  serviceName: text("service_name").notNull(),
  eventDate: text("event_date").notNull(),
  location: text("location").notNull().default(""),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("Pending"),
  amountInr: integer("amount_inr").notNull().default(0),
  paymentStatus: text("payment_status").notNull().default("Unpaid"),
  cashfreeOrderId: text("cashfree_order_id").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const paymentEvents = pgTable("payment_events", {
  id: serial("id").primaryKey(),
  provider: text("provider").notNull(),
  eventId: text("event_id").notNull().unique(),
  orderId: text("order_id").notNull(),
  bookingId: integer("booking_id").references(() => bookings.id, { onDelete: "set null" }),
  amountInr: integer("amount_inr").notNull(),
  status: text("status").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorEmail: text("actor_email").notNull().default(""),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull().default(""),
  outcome: text("outcome").notNull(),
  ipHash: text("ip_hash").notNull().default(""),
  metaJson: text("meta_json").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
