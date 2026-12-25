import type { Metadata } from "next";
import "./bangla.css";
import SearchLanding from "@/components/sections/bangla/SearchLanding";
import { TWINS } from "@/lib/bangla-paths";
import type { SearchPage } from "@/lib/data/bangla-pages";
import { fontVars } from "./font";

const SITE = "https://www.getminions.ai";

export function searchMetadata({ path, title, description, lang }: SearchPage): Metadata {
  const image = "/images/minions_ai_logo_primary_transparent.png";
  return {
    title,
    description,
    alternates: { canonical: path, ...(lang === "en" && { languages: TWINS }) },
    openGraph: { title, description, url: path, images: [image] },
    twitter: { card: "summary", title, description, images: [image] },
  };
}

export function SearchPageView({ page }: { page: SearchPage }) {
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.title,
    description: page.description,
    url: SITE + page.path,
    serviceType: "AI voice agent",
    provider: { "@id": `${SITE}/#organization` },
    areaServed: { "@type": "Country", name: "Bangladesh" },
  };
  return (
    <div style={fontVars} className="font-body" lang={page.lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }} />
      <SearchLanding page={page} />
    </div>
  );
}
