"use client";

import { CheckCircle2, ChevronDown, Eye, EyeOff, ImagePlus, KeyRound, Save, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { SafeImage } from "@/components/public/SafeImage";
import { pickText, type Lang } from "@/lib/i18n";
import { normalizeImageUrl } from "@/lib/media-security";

export type AdminProfileDTO = {
  id: number;
  email: string;
  name: string;
  avatarUrl: string;
  role: string;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export type AdminActivityDTO = {
  id: number;
  action: string;
  entity: string;
  outcome: string;
  createdAt: string;
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function ProfileClient({
  lang,
  initialProfile,
  recentLogs,
}: {
  lang: Lang;
  initialProfile: AdminProfileDTO;
  recentLogs: AdminActivityDTO[];
}) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const safeAvatarPreview = normalizeImageUrl(avatarUrl);

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    setProfileErr("");
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, avatarUrl }),
      });
      const data = (await res.json()) as { profile?: AdminProfileDTO; error?: string };
      if (!res.ok) {
        setProfileErr(data.error ?? pickText(lang, "Failed to save profile.", "ప్రొఫైల్ సేవ్ కాలేదు."));
        return;
      }
      if (data.profile) {
        setName(data.profile.name);
        setAvatarUrl(data.profile.avatarUrl);
      }
      setProfileMsg(pickText(lang, "Profile details saved.", "ప్రొఫైల్ వివరాలు సేవ్ అయ్యాయి."));
      router.refresh();
    } catch {
      setProfileErr(pickText(lang, "Network error.", "నెట్‌వర్క్ లోపం."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    if (!currentPassword) {
      setPwErr(pickText(lang, "Enter your current password.", "ప్రస్తుత పాస్‌వర్డ్ నమోదు చేయండి."));
      return;
    }
    if (newPassword.length < 10) {
      setPwErr(pickText(lang, "New password must be at least 10 characters.", "కొత్త పాస్‌వర్డ్ కనీసం 10 అక్షరాలు ఉండాలి."));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr(pickText(lang, "New password and confirmation do not match.", "కొత్త పాస్‌వర్డ్ సరిపోలలేదు."));
      return;
    }
    if (newPassword === currentPassword) {
      setPwErr(pickText(lang, "Choose a different password from your current one.", "ప్రస్తుత పాస్‌వర్డ్ కంటే భిన్నమైన పాస్‌వర్డ్ ఇవ్వండి."));
      return;
    }

    setSavingPw(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as { passwordChanged?: boolean; error?: string };
      if (!res.ok) {
        setPwErr(data.error ?? pickText(lang, "Failed to update password.", "పాస్‌వర్డ్ మార్చడం సాధ్యం కాలేదు."));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg(
        pickText(
          lang,
          "Password updated successfully. Use your new password next time you sign in.",
          "పాస్‌వర్డ్ విజయవంతంగా మార్చబడింది. తదుపరి సారి కొత్త పాస్‌వర్డ్‌తో లాగిన్ అవ్వండి."
        )
      );
      router.refresh();
    } catch {
      setPwErr(pickText(lang, "Network error.", "నెట్‌వర్క్ లోపం."));
    } finally {
      setSavingPw(false);
    }
  }

  const initial = (name.trim() || initialProfile.email).charAt(0).toUpperCase();
  const pwMatches = Boolean(newPassword && confirmPassword && newPassword === confirmPassword);
  const inputCls =
    "studio-input min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none";
  const inputStyle = {
    backgroundColor: "var(--bg)",
    borderColor: "var(--line-strong)",
    color: "var(--ink)",
  };

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-3xl font-medium sm:text-4xl">
          {pickText(lang, "Admin profile", "అడ్మిన్ ప్రొఫైల్")}
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
          {pickText(
            lang,
            "Upload your profile photo, update account details, change password, and review security activity.",
            "ప్రొఫైల్ ఫోటో అప్‌లోడ్ చేయండి, ఖాతా వివరాలు & పాస్‌వర్డ్ మార్చండి, సెక్యూరిటీ లాగ్స్ చూడండి."
          )}
        </p>
      </div>

      {/* Identity Overview Card */}
      <section className="glass-surface flex flex-wrap items-center justify-between gap-5 rounded-2xl border p-6">
        <div className="flex items-center gap-4">
          <div
            className="font-display relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border-2 text-3xl font-semibold"
            style={{
              backgroundColor: "var(--accent-soft)",
              borderColor: "var(--accent)",
              color: "var(--accent-strong)",
              boxShadow: "0 0 22px color-mix(in srgb, var(--accent-gold) 32%, transparent)",
            }}
          >
            {safeAvatarPreview ? (
              <SafeImage
                src={safeAvatarPreview}
                samplePhoto="studio"
                alt={name || "Admin avatar"}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              initial
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-display truncate text-2xl font-medium">{name || initialProfile.name}</h2>
            <p className="truncate text-sm" style={{ color: "var(--muted)" }}>
              {initialProfile.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent)",
                  color: "var(--accent-strong)",
                }}
              >
                <ShieldCheck className="h-3 w-3" />
                {initialProfile.role}
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5"
                style={{ borderColor: "var(--line-strong)", color: "var(--green)" }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--green)" }} />
                {initialProfile.active ? pickText(lang, "Active", "యాక్టివ్") : pickText(lang, "Disabled", "నిలిపివేయబడింది")}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-1 text-left text-xs sm:text-right" style={{ color: "var(--muted)" }}>
          <span>
            {pickText(lang, "Last login:", "చివరి లాగిన్:")}{" "}
            <strong style={{ color: "var(--ink)" }}>{formatDateTime(initialProfile.lastLoginAt)}</strong>
          </span>
          <span>
            {pickText(lang, "Member since:", "చేరిన తేదీ:")}{" "}
            <strong style={{ color: "var(--ink)" }}>{formatDateTime(initialProfile.createdAt)}</strong>
          </span>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card 1: Profile Photo & Details */}
        <form onSubmit={handleSaveDetails} className="glass-surface grid gap-5 rounded-2xl border p-6">
          <div className="flex items-center gap-2 text-sm font-bold">
            <UserRound className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
            <h2>{pickText(lang, "Profile photo & details", "ప్రొఫైల్ ఫోటో & వివరాలు")}</h2>
          </div>

          <div className="grid gap-4">
            <div
              className="flex flex-wrap items-center gap-4 rounded-2xl border p-4"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
            >
              <div
                className="font-display relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border text-2xl font-semibold"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent)",
                  color: "var(--accent-strong)",
                }}
              >
                {safeAvatarPreview ? (
                  <SafeImage
                    src={safeAvatarPreview}
                    samplePhoto="studio"
                    alt="Profile preview"
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <ImagePlus className="h-6 w-6" />
                )}
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <CloudinaryUploader
                  folder="anantha-studio/avatars"
                  lang={lang}
                  onUploaded={(url) => {
                    setAvatarUrl(url);
                    setProfileMsg("");
                  }}
                />
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl("")}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-bold transition hover:border-[var(--red)]"
                    style={{ borderColor: "var(--line-strong)", color: "var(--red)" }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{pickText(lang, "Remove", "తొలగించు")}</span>
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="admin-avatar-url" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Profile image HTTPS URL (optional)", "ప్రొఫైల్ చిత్రం లింక్ (ఐచ్ఛికం)")}
              </label>
              <input
                id="admin-avatar-url"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://res.cloudinary.com/..."
                className={inputCls}
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="admin-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Display name *", "పేరు *")}
              </label>
              <input
                id="admin-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
                style={inputStyle}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Email (allowlisted owner)", "ఇమెయిల్")}
              </label>
              <input
                type="email"
                value={initialProfile.email}
                readOnly
                className="min-h-[44px] w-full cursor-not-allowed rounded-xl border px-3.5 py-2.5 text-sm opacity-70"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
            >
              <Save className="h-4 w-4" />
              <span>{savingProfile ? pickText(lang, "Saving...", "సేవ్ అవుతోంది...") : pickText(lang, "Save profile", "ప్రొఫైల్ సేవ్ చేయండి")}</span>
            </button>
            {profileMsg && <span className="text-xs font-semibold sm:text-sm" style={{ color: "var(--green)" }}>{profileMsg}</span>}
            {profileErr && <span className="text-xs font-semibold sm:text-sm" style={{ color: "var(--red)" }}>{profileErr}</span>}
          </div>
        </form>

        {/* Card 2: Change Password */}
        <form onSubmit={handleChangePassword} className="glass-surface grid gap-5 rounded-2xl border p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <KeyRound className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
              <h2>{pickText(lang, "Change password", "పాస్‌వర్డ్ మార్చండి")}</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold"
              style={{ borderColor: "var(--line-strong)", color: "var(--muted)" }}
            >
              {showPasswords ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              <span>{showPasswords ? pickText(lang, "Hide", "దాచు") : pickText(lang, "Show", "చూపు")}</span>
            </button>
          </div>

          <div className="grid gap-4">
            <div>
              <label htmlFor="admin-cur-pw" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Current password *", "ప్రస్తుత పాస్‌వర్డ్ *")}
              </label>
              <input
                id="admin-cur-pw"
                type={showPasswords ? "text" : "password"}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••••"
                className={inputCls}
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="admin-new-pw" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "New password (min 10 chars) *", "కొత్త పాస్‌వర్డ్ (కనీసం 10 అక్షరాలు) *")}
              </label>
              <input
                id="admin-new-pw"
                type={showPasswords ? "text" : "password"}
                required
                minLength={10}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••"
                className={inputCls}
                style={inputStyle}
              />
              <p className="mt-1 text-[11px]" style={{ color: newPassword.length >= 10 ? "var(--green)" : "var(--muted)" }}>
                {newPassword.length >= 10
                  ? pickText(lang, "✓ Strong enough (10+ characters)", "✓ సరిపడిన పొడవు (10+ అక్షరాలు)")
                  : pickText(lang, `${newPassword.length}/10 characters minimum`, `కనీసం 10 అక్షరాలు (${newPassword.length}/10)`)}
              </p>
            </div>

            <div>
              <label htmlFor="admin-cfm-pw" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                {pickText(lang, "Confirm new password *", "కొత్త పాస్‌వర్డ్ నిర్ధారించండి *")}
              </label>
              <input
                id="admin-cfm-pw"
                type={showPasswords ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••"
                className={inputCls}
                style={inputStyle}
              />
              {confirmPassword && (
                <p className="mt-1 text-[11px] font-medium" style={{ color: pwMatches ? "var(--green)" : "var(--red)" }}>
                  {pwMatches
                    ? pickText(lang, "✓ Passwords match", "✓ పాస్‌వర్డ్స్ సరిపోలాయి")
                    : pickText(lang, "Passwords do not match", "పాస్‌వర్డ్స్ సరిపోలలేదు")}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={savingPw}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
            >
              <KeyRound className="h-4 w-4" />
              <span>{savingPw ? pickText(lang, "Updating...", "మారుతోంది...") : pickText(lang, "Update password", "పాస్‌వర్డ్ మార్చండి")}</span>
            </button>
            {pwMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm" style={{ color: "var(--green)" }}>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {pwMsg}
              </span>
            )}
            {pwErr && <span className="text-xs font-semibold sm:text-sm" style={{ color: "var(--red)" }}>{pwErr}</span>}
          </div>
        </form>
      </div>

      {/* Card 3: Recent Security Activity (Collapsible, closed by default) */}
      <section className="glass-surface overflow-hidden rounded-2xl border">
        <button
          type="button"
          onClick={() => setActivityOpen((v) => !v)}
          aria-expanded={activityOpen}
          className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left transition hover:bg-[var(--bg)]/60"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold">
            <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--accent-strong)" }} />
            <h2>{pickText(lang, "Recent security activity", "ఇటీవలి సెక్యూరిటీ లాగ్స్")}</h2>
            <span
              className="tabular-nums rounded-full border px-2 py-0.5 text-[10px] font-bold"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--line-strong)",
                color: "var(--accent-strong)",
              }}
            >
              {recentLogs.length}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${activityOpen ? "rotate-180" : ""}`}
            style={{ color: "var(--muted)" }}
          />
        </button>

        {activityOpen && (
          <div className="border-t px-6 py-5" style={{ borderColor: "var(--line)" }}>
            {recentLogs.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                {pickText(lang, "No recent activity logged yet.", "ఇంకా ఎటువంటి కార్యాచరణ నమోదు కాలేదు.")}
              </p>
            ) : (
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {recentLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
                  >
                    <div className="min-w-0">
                      <strong className="block truncate font-mono text-[12px]">{log.action}</strong>
                      <span className="block text-[11px]" style={{ color: "var(--muted)" }}>
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                    <span
                      className="shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase"
                      style={{
                        borderColor: log.outcome === "success" ? "var(--green)" : "var(--red)",
                        color: log.outcome === "success" ? "var(--green)" : "var(--red)",
                      }}
                    >
                      {log.outcome}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
