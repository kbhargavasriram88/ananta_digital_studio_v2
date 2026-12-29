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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const nextNorm = normalizeImageUrl(props.src);
    const next = nextNorm && nextNorm.length > 0 ? nextNorm : fallback;
    setImgSrc((prev) => {
      if (prev !== next) setLoaded(false);
      return next;
    });
  }, [props.src, fallback]);

  const unoptimized = !canOptimize(imgSrc);
  const fadeCls = `${props.className ?? ""} transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`.trim();

  if (props.fill) {
    return (
      <>
        {!loaded && (
          <span
            aria-hidden="true"
            className="skeleton-shimmer pointer-events-none absolute inset-0"
          />
        )}
        <Image
          src={imgSrc}
          alt={props.alt}
          fill
          sizes={props.sizes ?? "(max-width: 768px) 100vw, 33vw"}
          priority={props.priority}
          unoptimized={unoptimized}
          className={fadeCls}
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (imgSrc !== fallback) {
              setImgSrc(fallback);
            } else {
              setLoaded(true);
            }
          }}
        />
      </>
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
      className={fadeCls}
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        } else {
          setLoaded(true);
        }
      }}
    />
  );
}
