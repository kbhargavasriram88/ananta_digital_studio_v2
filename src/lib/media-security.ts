export const SAMPLE_PHOTOS = {
  wedding: "/images/sample-wedding.webp",
  bridal: "/images/sample-bridal.webp",
  engagement: "/images/sample-engagement.webp",
  events: "/images/sample-events.webp",
  portrait: "/images/sample-portrait.webp",
  studio: "/images/sample-studio.webp",
  frames: "/images/product-frames.webp",
  lamination: "/images/product-lamination.webp",
  flex: "/images/product-flex.webp",
  gifts: "/images/product-gifts.webp",
} as const;

export type SamplePhotoKey = keyof typeof SAMPLE_PHOTOS;

export function resolveSampleImage(key: string | null | undefined): string {
  if (key && key in SAMPLE_PHOTOS) {
    return SAMPLE_PHOTOS[key as SamplePhotoKey];
  }
  return SAMPLE_PHOTOS.studio;
}

const DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,64}$/;
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{5,15}$/;

function extractDriveId(u: URL): string {
  if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) return "";
  const pathMatch = u.pathname.match(/\/file\/d\/([^/]+)/);
  const candidate = pathMatch?.[1] ?? u.searchParams.get("id") ?? "";
  return DRIVE_ID_RE.test(candidate) ? candidate : "";
}

function parseSafeHttpsUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("//")) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:") return null;
    if (u.username || u.password) return null;
    return u;
  } catch {
    return null;
  }
}

export function normalizeImageUrl(raw: string | null | undefined): string | null {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return "";
  const u = parseSafeHttpsUrl(trimmed);
  if (!u) return null;
  if (/(^|\.)drive\.google\.com$/i.test(u.hostname)) {
    const id = extractDriveId(u);
    return id ? `https://lh3.googleusercontent.com/d/${id}` : null;
  }
  return u.href;
}

export type ParsedVideo =
  | { kind: "iframe"; embedUrl: string; thumbUrl: string; openUrl: string }
  | { kind: "video"; src: string; thumbUrl: string; openUrl: string }
  | { kind: "external"; embedUrl: ""; thumbUrl: string; openUrl: string };

export function parseVideoUrl(raw: string | null | undefined): ParsedVideo | null {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return null;
  const u = parseSafeHttpsUrl(trimmed);
  if (!u) return null;

  const host = u.hostname.toLowerCase();
  if (
    host === "youtu.be" ||
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "www.youtube-nocookie.com"
  ) {
    let id = "";
    if (host === "youtu.be") {
      id = u.pathname.slice(1).split("/")[0] ?? "";
    } else if (u.pathname.startsWith("/shorts/") || u.pathname.startsWith("/embed/")) {
      id = u.pathname.split("/")[2] ?? "";
    } else {
      id = u.searchParams.get("v") ?? "";
    }
    if (!YOUTUBE_ID_RE.test(id)) return null;
    return {
      kind: "iframe",
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      openUrl: u.href,
    };
  }

  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const match = u.pathname.match(/\/(?:video\/)?(\d+)/);
    const id = match?.[1] ?? "";
    if (!VIMEO_ID_RE.test(id)) return null;
    return {
      kind: "iframe",
      embedUrl: `https://player.vimeo.com/video/${id}`,
      thumbUrl: "",
      openUrl: u.href,
    };
  }

  if (/(^|\.)drive\.google\.com$/i.test(host)) {
    const id = extractDriveId(u);
    if (!id) return null;
    return {
      kind: "iframe",
      embedUrl: `https://drive.google.com/file/d/${id}/preview`,
      thumbUrl: `https://lh3.googleusercontent.com/d/${id}`,
      openUrl: u.href,
    };
  }

  if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) {
    return {
      kind: "video",
      src: u.href,
      thumbUrl: "",
      openUrl: u.href,
    };
  }

  return {
    kind: "external",
    embedUrl: "",
    thumbUrl: "",
    openUrl: u.href,
  };
}

export function safeHttpsLink(raw: string | null | undefined): string {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return "";
  const u = parseSafeHttpsUrl(trimmed);
  return u ? u.href : "";
}

export function normalizeGoogleMapsEmbedUrl(raw: string | null | undefined): string | null {
  let trimmed = String(raw ?? "").trim();
  if (!trimmed) return "";

  if (/<iframe\b/i.test(trimmed)) {
    const srcMatch = trimmed.match(/\ssrc=["']([^"']+)["']/i);
    if (!srcMatch?.[1]) return null;
    trimmed = srcMatch[1].trim();
  }

  const u = parseSafeHttpsUrl(trimmed);
  if (!u) return null;

  const host = u.hostname.toLowerCase();
  const path = u.pathname;

  if ((host === "www.google.com" || host === "google.com") && path.startsWith("/maps/embed")) {
    return u.href;
  }

  if (host === "maps.google.com" && (path === "/maps" || path === "/maps/") && u.searchParams.get("output") === "embed") {
    return u.href;
  }

  return null;
}
