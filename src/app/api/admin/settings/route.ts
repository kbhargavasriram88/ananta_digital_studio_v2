import { eq } from "drizzle-orm";
import { studioSettings } from "@/db/schema";
import { guardAdminMutation, guardAdminRead, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { writeAuditLog } from "@/lib/audit";
import { DEFAULT_SETTINGS } from "@/lib/default-catalog";
import { getDb } from "@/lib/db";
import { settingsInputSchema } from "@/lib/validation";

export async function GET() {
  const guard = await guardAdminRead();
  if (!guard.ok) return guard.response;

  try {
    const db = getDb();
    const [row] = await db.select().from(studioSettings).where(eq(studioSettings.id, 1)).limit(1);
    return noStoreJson({ settings: row ?? { id: 1, ...DEFAULT_SETTINGS } });
  } catch {
    return noStoreJson({ error: "Failed to load settings" }, 500);
  }
}

export async function PATCH(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const body = await parseJsonBody(req);
  const parsed = settingsInputSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
    const detail = issue?.message ? `${field}${issue.message}` : "Invalid settings values";
    return noStoreJson({ error: detail }, 400);
  }

  try {
    const db = getDb();
    const [item] = await db
      .insert(studioSettings)
      .values({ id: 1, ...parsed.data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: studioSettings.id,
        set: { ...parsed.data, updatedAt: new Date() },
      })
      .returning();

    await writeAuditLog({
      actorEmail: guard.actor.email,
      action: "settings.update",
      entity: "studio_settings",
      entityId: 1,
      outcome: "success",
      ipHash: guard.ipHash,
      meta: {
        upiQrEnabled: parsed.data.upiQrEnabled,
        googleMapsEnabled: parsed.data.googleMapsEnabled,
        packageRulesEnabled: parsed.data.packageRulesEnabled,
      },
    });

    return noStoreJson({ settings: item });
  } catch {
    return noStoreJson({ error: "Failed to save settings" }, 500);
  }
}
