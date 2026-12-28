import { NextResponse } from "next/server";
import { z } from "zod";
import { LANG_COOKIE, THEME_COOKIE } from "@/lib/preferences";
import { verifySameOrigin } from "@/lib/security";

const prefsSchema = z
  .object({
    lang: z.enum(["en", "te"]).optional(),
    theme: z.enum(["light", "dark"]).optional(),
  })
  .strict();

export async function POST(req: Request) {
  if (!verifySameOrigin(req.headers)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = prefsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  }

  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  const cookieBase = {
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  };

  if (parsed.data.lang) {
    res.cookies.set(LANG_COOKIE, parsed.data.lang, cookieBase);
  }
  if (parsed.data.theme) {
    res.cookies.set(THEME_COOKIE, parsed.data.theme, cookieBase);
  }

  return res;
}
