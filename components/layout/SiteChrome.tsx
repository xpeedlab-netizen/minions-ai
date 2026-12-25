"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isBanglaPage } from "@/lib/bangla-paths";

/** The floating WhatsApp button. On phones it covered /bangla's text, so there the header has it instead. */
export function WhatsAppSpot({ children }: { children: ReactNode }) {
  return <div className={isBanglaPage(usePathname()) ? "hidden md:contents" : "contents"}>{children}</div>;
}

/**
 * The site's shared header, footer and mobile bar, hidden on /bangla and the pages around it.
 *
 * /bangla is a standalone landing page for Bangladeshi businesses with its own header
 * and footer. The shared ones sell to US real estate teams (invariant #3).
 */
export default function SiteChrome({ children }: { children: ReactNode }) {
  return isBanglaPage(usePathname()) ? null : children;
}
