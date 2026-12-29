"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { pickText, type Lang } from "@/lib/i18n";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 5 * 1024 * 1024;

export function CloudinaryUploader({
  folder,
  lang,
  onUploaded,
}: {
  folder:
    | "anantha-studio/gallery"
    | "anantha-studio/products"
    | "anantha-studio/services"
    | "anantha-studio/upi-qr"
    | "anantha-studio/avatars";
  lang: Lang;
  onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    if (!ALLOWED_MIME.includes(file.type)) {
      setError(pickText(lang, "Use JPEG, PNG, WebP, or AVIF.", "JPEG, PNG, WebP లేదా AVIF వాడండి."));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(pickText(lang, "File must be 5 MB or smaller.", "ఫైల్ 5 MB లోపు ఉండాలి."));
      return;
    }

    setUploading(true);
    try {
      const sigRes = await fetch("/api/admin/upload-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          mimeType: file.type,
          fileSizeBytes: file.size,
        }),
      });
      const sigData = (await sigRes.json()) as {
        signature?: string;
        timestamp?: number;
        cloudName?: string;
        apiKey?: string;
        folder?: string;
        allowedFormats?: string;
        error?: string;
      };
      if (!sigRes.ok || !sigData.signature || !sigData.cloudName || !sigData.apiKey) {
        setError(sigData.error ?? pickText(lang, "Upload unavailable.", "అప్‌లోడ్ అందుబాటులో లేదు."));
        return;
      }

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", sigData.apiKey);
      form.append("timestamp", String(sigData.timestamp));
      form.append("signature", sigData.signature);
      form.append("folder", sigData.folder ?? folder);
      if (sigData.allowedFormats) form.append("allowed_formats", sigData.allowedFormats);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(sigData.cloudName)}/image/upload`,
        { method: "POST", body: form }
      );
      const uploaded = (await uploadRes.json()) as { secure_url?: string; error?: { message?: string } };
      if (!uploadRes.ok || !uploaded.secure_url) {
        setError(uploaded.error?.message ?? pickText(lang, "Cloudinary upload failed.", "అప్‌లోడ్ విఫలమైంది."));
        return;
      }

      onUploaded(uploaded.secure_url);
    } catch {
      setError(pickText(lang, "Upload failed. Check Cloudinary config.", "అప్‌లోడ్ విఫలమైంది."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label
        className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
      >
        <Upload className="h-3.5 w-3.5" />
        <span>
          {uploading
            ? pickText(lang, "Uploading to Cloudinary...", "అప్‌లోడ్ అవుతోంది...")
            : pickText(lang, "Upload image to Cloudinary", "Cloudinary లో అప్‌లోడ్ చేయండి")}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={uploading}
          onChange={handleFileChange}
          className="sr-only"
        />
      </label>
      {error && (
        <span className="text-xs font-semibold" style={{ color: "var(--red)" }}>
          {error}
        </span>
      )}
    </div>
  );
}
