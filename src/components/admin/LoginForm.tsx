"use client";

import {
  AlertCircle,
  CalendarDays,
  Eye,
  EyeOff,
  ImageIcon,
  Loader2,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
} from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]" style={{ backgroundColor: "var(--bg)" }}>
      {/* Left Editorial Photography Showcase */}
      <div className="relative hidden min-h-screen overflow-hidden bg-[#17120d] lg:block">
        <SafeImage
          samplePhoto="wedding"
          alt="Anantha Digital Studio editorial photography"
          fill
          priority
          sizes="55vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#110c07]/95 via-[#110c07]/35 to-[#110c07]/30" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #d4a857 0%, transparent 70%)" }}
        />

        {/* Top-left Brand Pill */}
        <div className="absolute left-10 top-10">
          <div className="glass-dark inline-flex items-center gap-3 rounded-full border px-4 py-2">
            <span className="font-display grid h-8 w-8 -rotate-6 place-items-center rounded-full border border-[#e2be79]/70 text-lg italic text-[#e2be79]">
              A
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#fff8ed]">
              {pickText(lang, "Est. 2009 · Malikipuram", "2009 నుండి · మలికిపురం")}
            </span>
          </div>
        </div>

        {/* Bottom Glass Portal Summary Card */}
        <div className="glass-dark absolute bottom-10 left-10 right-10 rounded-3xl border p-8 text-[#fff8ed]">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e2be79]/45 bg-[#d4a857]/18 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#f6dc9c]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{pickText(lang, "Private Owner Portal", "ప్రైవేట్ ఓనర్ పోర్టల్")}</span>
          </div>
          <div className="font-display mt-3.5 text-4xl font-medium tracking-wide sm:text-5xl">
            ANANTHA <span className="text-[#e2be79]">Studio</span>
          </div>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#e8d8c4]">
            {pickText(
              lang,
              "Manage bookings, gallery collections, packages, custom rules, Google Maps location, and UPI payments in one secure workspace.",
              "బుకింగ్స్, గ్యాలరీ, ప్యాకేజీలు, నియమాలు, Google Maps మరియు UPI చెల్లింపులను ఒకే సురక్షిత కన్సోల్‌లో నిర్వహించండి."
            )}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f4e6d2]">
              <CalendarDays className="h-4 w-4 text-[#e2be79]" />
              <span>{pickText(lang, "Calendar", "క్యాలెండర్")}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f4e6d2]">
              <ImageIcon className="h-4 w-4 text-[#e2be79]" />
              <span>{pickText(lang, "Gallery", "గ్యాలరీ")}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f4e6d2]">
              <QrCode className="h-4 w-4 text-[#e2be79]" />
              <span>{pickText(lang, "UPI & Rules", "UPI & నియమాలు")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Column */}
      <div className="relative flex flex-col justify-center overflow-hidden px-5 py-16 sm:px-10 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)" }}
        />

        <div className="absolute right-5 top-5 z-10 sm:right-8 sm:top-6">
          <PreferenceToggles lang={lang} theme={theme} />
        </div>

        <div className="relative mx-auto w-full max-w-[420px]">
          {/* Elevated Glass Login Card */}
          <div className="glass-surface relative overflow-hidden rounded-3xl border p-7 sm:p-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, var(--accent-gold) 35%, var(--accent) 65%, transparent 100%)",
              }}
            />

            <div className="mb-7 flex items-center gap-3">
              <span
                className="font-display grid h-11 w-11 -rotate-6 place-items-center rounded-full border-2 text-2xl italic"
                style={{
                  borderColor: "var(--accent)",
                  color: "var(--accent)",
                  backgroundColor: "var(--accent-soft)",
                }}
              >
                A
              </span>
              <div>
                <div className="font-display brand-wordmark text-2xl font-semibold leading-none">
                  ANANTHA
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--muted)" }}>
                  {pickText(lang, "Owner console", "ఓనర్ కన్సోల్")}
                </div>
              </div>
            </div>

            <div
              className="glass-pill mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ color: "var(--accent-strong)" }}
            >
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              <span>{pickText(lang, "Authorized access", "అధికారిక ప్రవేశం")}</span>
            </div>

            <h1 className="font-display text-3xl font-medium sm:text-4xl">
              {pickText(lang, "Studio sign in", "స్టూడియో సైన్ ఇన్")}
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--muted)" }}>
              {pickText(
                lang,
                "Sign in with your allowlisted owner email and password.",
                "మీ అధికారిక ఓనర్ ఇమెయిల్ మరియు పాస్‌వర్డ్‌తో లాగిన్ అవ్వండి."
              )}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 grid gap-4">
              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  {pickText(lang, "Owner email", "ఓనర్ ఇమెయిల్")}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--muted)" }}
                  />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="owner@ananthadigitalstudio.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="studio-input min-h-[46px] w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm outline-none"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)", color: "var(--ink)" }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  {pickText(lang, "Password", "పాస్‌వర్డ్")}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--muted)" }}
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="studio-input min-h-[46px] w-full rounded-xl border py-2.5 pl-10 pr-11 text-sm outline-none"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)", color: "var(--ink)" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg transition hover:bg-[var(--accent-soft)]"
                    style={{ color: "var(--muted)" }}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
                  style={{
                    borderColor: "var(--red)",
                    color: "var(--red)",
                    backgroundColor: "color-mix(in srgb, var(--red) 8%, transparent)",
                  }}
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-60"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--on-accent)",
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{pickText(lang, "Signing in...", "సైన్ ఇన్ అవుతోంది...")}</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>{pickText(lang, "Sign in to console", "కన్సోల్‌లో సైన్ ఇన్ చేయండి")}</span>
                  </>
                )}
              </button>
            </form>

            <div
              className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t pt-4 text-[11px]"
              style={{ borderColor: "var(--line)", color: "var(--muted)" }}
            >
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" style={{ color: "var(--green)" }} />
                {pickText(lang, "Encrypted session", "ఎన్‌క్రిప్టెడ్ సెషన్")}
              </span>
              <span aria-hidden="true">·</span>
              <span>{pickText(lang, "12h auto-expiry", "12 గంటల ఆటో-ఎక్స్‌పైరీ")}</span>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <Link
              href="/"
              className="glass-pill inline-flex min-h-[40px] w-fit items-center gap-2 rounded-full border px-5 py-2 text-xs font-bold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              style={{ color: "var(--accent-strong)" }}
            >
              <span>←</span>
              <span>{pickText(lang, "Back to website", "వెబ్‌సైట్‌కు తిరిగి")}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
