import { asc } from "drizzle-orm";
import { products } from "@/db/schema";
import { guardAdminMutation, guardAdminRead, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { productInputSchema } from "@/lib/validation";

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;
  try {
    const db = getDb();
    const rows = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));
    return noStoreJson({ items: rows });
  } catch {
    return noStoreJson({ error: "Failed to load products" }, 500);
  }
}

export async function POST(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;
  const body = await parseJsonBody(req);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) return noStoreJson({ error: "Invalid product fields" }, 400);

  try {
    const db = getDb();
    const [item] = await db.insert(products).values(parsed.data).returning();
    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "products.create",
      entity: "products",
      entityId: item?.id,
      outcome: "success",
      ipHash: guard.ipHash,
    });
    return noStoreJson({ item }, 201);
  } catch {
    return noStoreJson({ error: "Failed to create product" }, 500);
  }
}
