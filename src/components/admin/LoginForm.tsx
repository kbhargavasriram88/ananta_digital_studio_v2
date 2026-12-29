"use client";

import { Lock, ShieldCheck } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PreferenceToggles } from "@/components/public/PreferenceToggles";
import { SafeImage } from "@/components/public/SafeImage";
import { pickText, type Lang, type Theme } from "@/lib/i18n";

export function LoginForm({ lang, theme }: { lang: Lang; theme: Theme }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });
      if (!res || res.error || !res.ok) {
        setError(pickText(lang, "Invalid credentials", "చెల్లని వివరాలు"));
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError(pickText(lang, "Invalid credentials", "చెల్లని వివరాలు"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2" style={{ backgroundColor: "var(--surface)" }}>
      <div className="relative hidden min-h-screen overflow-hidden bg-[#1e1a16] lg:block">
        <SafeImage
          samplePhoto="wedding"
          alt="Anantha Digital Studio editorial photography"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120d08]/90 via-[#120d08]/25 to-transparent" />
        <div className="glass-dark absolute bottom-10 left-10 right-10 rounded-2xl border p-6 text-[#fff8ed]">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e2be79]/35 bg-[#d4a857]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#e2be79]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{pickText(lang, "Private Owner Portal", "ప్రైవేట్ ఓనర్ పోర్టల్")}</span>
          </div>
          <div className="font-display mt-3 text-4xl tracking-wider">ANANTHA</div>
          <p className="mt-1.5 text-sm text-[#e8d8c4]">
            {pickText(
              lang,
              "Studio operations, booking calendar & catalog console",
              "స్టూడియో నిర్వహణ, బుకింగ్ క్యాలెండర్ & క్యాటలాగ్ కన్సోల్"
            )}
          </p>
        </div>
      </div>

      <div className="relative flex flex-col justify-center px-6 py-16 sm:px-12">
        <div className="absolute right-6 top-6">
          <PreferenceToggles lang={lang} theme={theme} />
        </div>

        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3">
            <span
              className="font-display grid h-10 w-10 -rotate-6 place-items-center rounded-full border text-2xl italic"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              A
            </span>
            <div>
              <div className="font-display brand-wordmark text-2xl font-semibold leading-none">
                ANANTHA
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--muted)" }}>
                {pickText(lang, "Owner console", "ఓనర్ కన్సోల్")}
              </div>
            </div>
          </div>

          <h1 className="font-display text-4xl font-medium">
            {pickText(lang, "Studio sign in", "స్టూడియో సైన్ ఇన్")}
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            {pickText(
              lang,
              "Authorized studio owners only. Sessions expire automatically.",
              "అధికారిక స్టూడియో నిర్వాహకులకు మాత్రమే."
            )}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 grid gap-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Owner email", "ఓనర్ ఇమెయిల్")}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Password", "పాస్‌వర్డ్")}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-semibold" style={{ color: "var(--red)" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--on-accent)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <Lock className="h-4 w-4" />
              <span>
                {submitting
                  ? pickText(lang, "Signing in...", "సైన్ ఇన్ అవుతోంది...")
                  : pickText(lang, "Sign in", "సైన్ ఇన్ చేయండి")}
              </span>
            </button>
          </form>

          <Link
            href="/"
            className="glass-pill mt-8 inline-flex min-h-[38px] w-fit items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
            style={{ color: "var(--accent-strong)" }}
          >
            <span>←</span>
            <span>{pickText(lang, "Back to website", "వెబ్‌సైట్‌కు తిరిగి")}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
