import type { Metadata } from "next";
import { Anek_Bangla } from "next/font/google";
import type { CSSProperties } from "react";
import "./bangla.css";
import { pageTitle } from "@/lib/data/bangla-copy";
import BanglaLanding from "@/components/sections/bangla/BanglaLanding";

const anek = Anek_Bangla({ subsets: ["bengali", "latin"], display: "swap" });

/* One family for Bangla and Latin. Re-pointing the two font variables here makes every
   shared component (Button, SectionHeading) follow without its own override. */
const fontVars = {
  "--font-heading": anek.style.fontFamily,
  "--font-body": anek.style.fontFamily,
} as CSSProperties;

const title = pageTitle.bn;
const description =
  "বাংলায় কল ধরে, নিজেও কল দেয়। অর্ডার নেয়, ডেলিভারি কনফার্ম করে, বাকি টাকার কথা মনে করিয়ে দেয়। দিন-রাত চব্বিশ ঘণ্টা। এ পর্যন্ত ২,১০০+ কল।";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/bangla" },
  openGraph: { title, description, url: "/bangla", images: [] },
  twitter: { card: "summary", title, description, images: [] },
  // Hidden from search until Parvej's Bangla copy is complete. Remove at launch and
  // add /bangla to app/sitemap.ts.
  robots: { index: false, follow: true },
};

export default function BanglaPage() {
  return (
    <div style={fontVars} className="font-body">
      <BanglaLanding />
    </div>
  );
}
