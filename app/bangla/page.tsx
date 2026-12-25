import type { Metadata } from "next";
import { Anek_Bangla } from "next/font/google";
import type { CSSProperties } from "react";
import "./bangla.css";
import { pageTitle, shareTitle } from "@/lib/data/bangla-copy";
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
  "বাংলাদেশের ব্যবসার জন্য এআই ভয়েস এজেন্ট। বাংলায় কল ধরে, নিজেও কল দেয়। অর্ডার নেয়, ডেলিভারি কনফার্ম করে, বাকি টাকার কথা মনে করিয়ে দেয়। দিন-রাত চব্বিশ ঘণ্টা। এ পর্যন্ত ২,১০০+ কল।";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/bangla" },
  openGraph: { title: shareTitle, description, url: "/bangla", images: [] },
  twitter: { card: "summary", title: shareTitle, description, images: [] },
};

export default function BanglaPage() {
  return (
    <div style={fontVars} className="font-body">
      <BanglaLanding />
    </div>
  );
}
