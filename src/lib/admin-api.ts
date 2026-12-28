import "server-only";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { requireAdminApi, type AdminActor } from "@/lib/require-admin";
import { extractClientIp, hashIp, verifySameOrigin } from "@/lib/security";

export function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function parseJsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export async function guardAdminRead(): Promise<
  | { ok: true; actor: AdminActor }
  | { ok: false; response: NextResponse }
> {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth;
  if (!isDatabaseConfigured()) {
    return { ok: false, response: noStoreJson({ error: "Service unavailable" }, 503) };
  }
  return { ok: true, actor: auth.actor };
}

export async function guardAdminMutation(req: Request): Promise<
  | { ok: true; actor: AdminActor; ipHash: string }
  | { ok: false; response: NextResponse }
> {
  if (!verifySameOrigin(req.headers)) {
    return { ok: false, response: noStoreJson({ error: "Forbidden" }, 403) };
  }
  const auth = await requireAdminApi();
  if (!auth.ok) return auth;
  if (!isDatabaseConfigured()) {
    return { ok: false, response: noStoreJson({ error: "Service unavailable" }, 503) };
  }
  const ipHash = hashIp(extractClientIp(req.headers));
  return { ok: true, actor: auth.actor, ipHash };
}
