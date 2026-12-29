"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Slim top route-transition progress bar that starts smoothly when an internal
 * link is clicked and completes cleanly when Next.js finishes navigating.
 */
export function TopLoadingBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const trickleRef = useRef<number | null>(null);
  const doneRef = useRef<number | null>(null);

  const routeKey = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    // Route finished changing: snap to 100% and fade out if active
    if (trickleRef.current) {
      window.clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (visible) {
      setProgress(100);
      doneRef.current = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 360);
    }
    return () => {
      if (doneRef.current) {
        window.clearTimeout(doneRef.current);
        doneRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) {
          return;
        }
      } catch {
        return;
      }

      if (doneRef.current) {
        window.clearTimeout(doneRef.current);
        doneRef.current = null;
      }
      if (trickleRef.current) {
        window.clearInterval(trickleRef.current);
      }

      setVisible(true);
      setProgress(30);

      trickleRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 86) return prev;
          const step = prev < 55 ? 9 : 3;
          return Math.min(86, prev + step);
        });
      }, 220);

      // Safety fallback in case navigation is aborted
      doneRef.current = window.setTimeout(() => {
        if (trickleRef.current) {
          window.clearInterval(trickleRef.current);
          trickleRef.current = null;
        }
        setVisible(false);
        setProgress(0);
      }, 8000);
    }

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (trickleRef.current) window.clearInterval(trickleRef.current);
      if (doneRef.current) window.clearTimeout(doneRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[6px] overflow-hidden"
      style={{ backgroundColor: "var(--loader-track)" }}
    >
      <div
        className="relative h-full transition-[width] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          backgroundImage: "var(--loader-gradient)",
          boxShadow: "var(--loader-glow)",
        }}
      >
        <span
          className="studio-loader-sheen absolute inset-y-0 left-0 w-1/3"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)",
          }}
        />
      </div>
    </div>
  );
}
