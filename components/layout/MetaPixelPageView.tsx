"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Fires a Meta Pixel PageView on client-side navigation.
 *
 * The pixel's inline init script in app/layout.tsx sends the PageView for the first
 * load only. App Router navigations never reload the document, so without this every
 * visit after the landing page would be invisible to Meta. The first pathname is
 * skipped so the landing page is not counted twice.
 *
 * usePathname, NOT useSearchParams: this mounts in the root layout, and
 * useSearchParams outside a Suspense boundary silently flips the homepage from static
 * to dynamic (see [SEO-STATIC] in .claude/memory.md).
 */
export default function MetaPixelPageView() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (typeof window.fbq === "function") window.fbq("track", "PageView");
  }, [pathname]);

  return null;
}
