import "server-only";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { authOptions } from "@/lib/auth";
import { adminUsers } from "@/db/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getOwnerAllowlist } from "@/lib/env";

export type AdminActor = {
  id: number;
  email: string;
  name: string;
  role: string;
};

async function verifySessionActor(): Promise<
  | { status: "ok"; actor: AdminActor }
  | { status: "unauthenticated" }
  | { status: "forbidden" }
> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) {
    return { status: "unauthenticated" };
  }

  const allowlist = getOwnerAllowlist();
  if (!allowlist.includes(email)) {
    return { status: "forbidden" };
  }

  if (!isDatabaseConfigured()) {
    return { status: "forbidden" };
  }

  try {
    const db = getDb();
    const [user] = await db
      .select({
        id: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        active: adminUsers.active,
      })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (!user || !user.active) {
      return { status: "forbidden" };
    }

    return {
      status: "ok",
      actor: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch {
    return { status: "forbidden" };
  }
}

export async function requireAdmin(): Promise<AdminActor> {
  const result = await verifySessionActor();
  if (result.status !== "ok") {
    redirect("/admin/login");
  }
  return result.actor;
}

export async function requireAdminApi(): Promise<
  | { ok: true; actor: AdminActor }
  | { ok: false; response: NextResponse }
> {
  const result = await verifySessionActor();
  if (result.status === "unauthenticated") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  if (result.status === "forbidden") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  return { ok: true, actor: result.actor };
}
