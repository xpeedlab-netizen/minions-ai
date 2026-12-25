import { Anek_Bangla } from "next/font/google";
import type { CSSProperties } from "react";

const anek = Anek_Bangla({ subsets: ["bengali", "latin"], display: "swap" });

/* One family for Bangla and Latin. Re-pointing the two font variables here makes every
   shared component (Button, SectionHeading) follow without its own override. */
export const fontVars = {
  "--font-heading": anek.style.fontFamily,
  "--font-body": anek.style.fontFamily,
} as CSSProperties;
