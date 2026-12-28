import { loadLocalEnv } from "./load-env";

loadLocalEnv();

import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "../src/db/schema";
import {
  DEFAULT_GALLERY,
  DEFAULT_PACKAGES,
  DEFAULT_PRODUCTS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from "../src/lib/default-catalog";

async function readPassword(): Promise<string> {
  if (process.env.OWNER_PASSWORD) {
    return process.env.OWNER_PASSWORD;
  }
  const rl = readline.createInterface({ input, output });
  try {
    const pw = await rl.question("Enter owner password (min 12 chars): ");
    return pw.trim();
  } finally {
    rl.close();
  }
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  if (!/^postgres(ql)?:\/\//i.test(databaseUrl) || !/[?&]sslmode=require/i.test(databaseUrl)) {
    throw new Error("DATABASE_URL with sslmode=require must be set before seeding");
  }

  const email = (process.env.OWNER_EMAIL ?? "").trim().toLowerCase();
  const name = (process.env.OWNER_NAME ?? "Nagaraju").trim();
  if (!email || !email.includes("@")) {
    throw new Error("OWNER_EMAIL environment variable must be a valid email address");
  }

  const password = await readPassword();
  if (password.length < 12) {
    throw new Error("Owner password must be at least 12 characters long");
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });

  const passwordHash = await bcrypt.hash(password, 12);

  await db
    .insert(schema.adminUsers)
    .values({
      email,
      name,
      passwordHash,
      role: "owner",
      active: true,
    })
    .onConflictDoUpdate({
      target: schema.adminUsers.email,
      set: {
        name,
        passwordHash,
        active: true,
        updatedAt: new Date(),
      },
    });

  await db
    .insert(schema.studioSettings)
    .values({
      id: 1,
      ...DEFAULT_SETTINGS,
    })
    .onConflictDoNothing();

  const [svcRow] = await db.select({ value: count() }).from(schema.services);
  if ((svcRow?.value ?? 0) === 0) {
    await db.insert(schema.services).values(
      DEFAULT_SERVICES.map((s, idx) => ({
        slugKey: s.slugKey,
        nameEn: s.nameEn,
        nameTe: s.nameTe,
        descriptionEn: s.descriptionEn,
        descriptionTe: s.descriptionTe,
        samplePhoto: s.samplePhoto,
        imageUrl: s.imageUrl,
        published: true,
        sortOrder: idx,
      }))
    );
  }

  const [prodRow] = await db.select({ value: count() }).from(schema.products);
  if ((prodRow?.value ?? 0) === 0) {
    await db.insert(schema.products).values(
      DEFAULT_PRODUCTS.map((p, idx) => ({
        nameEn: p.nameEn,
        nameTe: p.nameTe,
        category: p.category,
        sizesEn: p.sizesEn,
        sizesTe: p.sizesTe,
        priceInr: p.priceInr,
        descriptionEn: p.descriptionEn,
        descriptionTe: p.descriptionTe,
        samplePhoto: p.samplePhoto,
        imageUrl: p.imageUrl,
        published: true,
        sortOrder: idx,
      }))
    );
  }

  const [pkgRow] = await db.select({ value: count() }).from(schema.packages);
  if ((pkgRow?.value ?? 0) === 0) {
    await db.insert(schema.packages).values(
      DEFAULT_PACKAGES.map((p, idx) => ({
        nameEn: p.nameEn,
        nameTe: p.nameTe,
        priceInr: p.priceInr,
        featuresEn: p.featuresEn,
        featuresTe: p.featuresTe,
        serviceKey: p.serviceKey,
        featured: p.featured,
        published: true,
        sortOrder: idx,
      }))
    );
  }

  const [galRow] = await db.select({ value: count() }).from(schema.galleryItems);
  if ((galRow?.value ?? 0) === 0) {
    await db.insert(schema.galleryItems).values(
      DEFAULT_GALLERY.map((g, idx) => ({
        titleEn: g.titleEn,
        titleTe: g.titleTe,
        category: g.category,
        mediaType: g.mediaType,
        samplePhoto: g.samplePhoto,
        imageUrl: g.imageUrl,
        videoUrl: g.videoUrl,
        published: true,
        sortOrder: idx,
      }))
    );
  }

  const [testRow] = await db.select({ value: count() }).from(schema.testimonials);
  if ((testRow?.value ?? 0) === 0) {
    await db.insert(schema.testimonials).values(
      DEFAULT_TESTIMONIALS.map((t, idx) => ({
        clientNameEn: t.clientNameEn,
        clientNameTe: t.clientNameTe,
        quoteEn: t.quoteEn,
        quoteTe: t.quoteTe,
        rating: t.rating,
        published: true,
        sortOrder: idx,
      }))
    );
  }

  const existingUser = await db
    .select({ id: schema.adminUsers.id, email: schema.adminUsers.email })
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.email, email))
    .limit(1);

  console.log(`Owner ready: ${existingUser[0]?.email} (id=${existingUser[0]?.id})`);
  await pool.end();
}

main().catch((err) => {
  console.error("Owner seed failed:", err instanceof Error ? err.message : "Unknown error");
  process.exit(1);
});
