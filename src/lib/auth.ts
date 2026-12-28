import "server-only";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { adminUsers } from "@/db/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getOwnerAllowlist } from "@/lib/env";
import { checkRateLimit } from "@/lib/rate-limit";
import { hashIp } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 12 * 60 * 60, // 12 hours
  },
  pages: {
    signIn: "/admin/login",
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-next-auth.session-token"
          : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 12 * 60 * 60,
      },
    },
  },
  providers: [
    CredentialsProvider({
      name: "Owner Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        const rawIp =
          (req?.headers?.["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
          (req?.headers?.["x-real-ip"] as string | undefined) ||
          "127.0.0.1";
        const ipHash = hashIp(rawIp);

        if (!email || !password || password.length > 200) {
          return null;
        }

        const rate = await checkRateLimit("admin_login", `${ipHash}:${email}`, 8, 15 * 60);
        if (!rate.allowed) {
          await writeAuditLog({
            actorEmail: email,
            action: "admin.login.rate_limited",
            entity: "auth",
            outcome: "denied",
            ipHash,
          });
          return null;
        }

        const allowlist = getOwnerAllowlist();
        if (!allowlist.includes(email) || !isDatabaseConfigured()) {
          await writeAuditLog({
            actorEmail: email,
            action: "admin.login",
            entity: "auth",
            outcome: "denied",
            ipHash,
          });
          return null;
        }

        try {
          const db = getDb();
          const [user] = await db
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.email, email))
            .limit(1);

          if (!user || !user.active) {
            await writeAuditLog({
              actorEmail: email,
              action: "admin.login",
              entity: "auth",
              outcome: "failure",
              ipHash,
            });
            return null;
          }

          const passwordOk = await bcrypt.compare(password, user.passwordHash);
          if (!passwordOk) {
            await writeAuditLog({
              actorEmail: email,
              action: "admin.login",
              entity: "auth",
              outcome: "failure",
              ipHash,
            });
            return null;
          }

          await db
            .update(adminUsers)
            .set({ lastLoginAt: new Date(), updatedAt: new Date() })
            .where(eq(adminUsers.id, user.id));

          await writeAuditLog({
            actorEmail: user.email,
            action: "admin.login",
            entity: "auth",
            entityId: user.id,
            outcome: "success",
            ipHash,
          });

          return {
            id: String(user.id),
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = (user as { role?: string }).role ?? "owner";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email ?? session.user.email;
        (session.user as { id?: string; role?: string }).id = String(token.uid ?? "");
        (session.user as { id?: string; role?: string }).role = String(token.role ?? "owner");
      }
      return session;
    },
  },
};
