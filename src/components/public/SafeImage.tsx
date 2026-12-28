"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { normalizeImageUrl, resolveSampleImage } from "@/lib/media-security";

const OPTIMIZED_HOSTS = new Set([
  "res.cloudinary.com",
  "lh3.googleusercontent.com",
  "i.ytimg.com",
]);

function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return u.protocol === "https:" && OPTIMIZED_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function SafeImage(props: {
  src?: string | null;
  samplePhoto?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const fallback = resolveSampleImage(props.samplePhoto);
  const normalized = normalizeImageUrl(props.src);
  const initial = normalized && normalized.length > 0 ? normalized : fallback;
  const [imgSrc, setImgSrc] = useState(initial);

  useEffect(() => {
    const nextNorm = normalizeImageUrl(props.src);
    setImgSrc(nextNorm && nextNorm.length > 0 ? nextNorm : fallback);
  }, [props.src, fallback]);

  const unoptimized = !canOptimize(imgSrc);

  if (props.fill) {
    return (
      <Image
        src={imgSrc}
        alt={props.alt}
        fill
        sizes={props.sizes ?? "(max-width: 768px) 100vw, 33vw"}
        priority={props.priority}
        unoptimized={unoptimized}
        className={props.className}
        onError={() => {
          if (imgSrc !== fallback) setImgSrc(fallback);
        }}
      />
    );
  }

  return (
    <Image
      src={imgSrc}
      alt={props.alt}
      width={props.width ?? 800}
      height={props.height ?? 600}
      sizes={props.sizes ?? "(max-width: 768px) 100vw, 50vw"}
      priority={props.priority}
      unoptimized={unoptimized}
      className={props.className}
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
    />
  );
}
