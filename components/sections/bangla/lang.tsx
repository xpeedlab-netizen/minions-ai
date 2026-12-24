"use client";

import { createContext, useContext } from "react";
import type { Copy, Lang } from "@/lib/data/bangla-copy";

export const LangContext = createContext<Lang>("bn");

/** The string for the chosen language; English while its Bangla is still to come. */
export function useText() {
  const lang = useContext(LangContext);
  return (copy: Copy) => (lang === "bn" && copy.bn ? copy.bn : copy.en);
}

/** Same, as an element that tells screen readers which language it is in. */
export function T({ v }: { v: Copy }) {
  const lang = useContext(LangContext);
  const useBangla = lang === "bn" && Boolean(v.bn);
  return <span lang={useBangla ? "bn" : "en"}>{useBangla ? v.bn : v.en}</span>;
}
