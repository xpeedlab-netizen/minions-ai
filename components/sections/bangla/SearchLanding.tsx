"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import { nav, pains, type Lang } from "@/lib/data/bangla-copy";
import type { SearchPage } from "@/lib/data/bangla-pages";
import BanglaFooter from "./BanglaFooter";
import BanglaHeader from "./BanglaHeader";
import CallRecords from "./CallRecords";
import Heading from "./Heading";
import { LangContext, T } from "./lang";
import LeadSection from "./LeadSection";
import { picture, Problem } from "./PainDialog";
import PriyaFaq from "./PriyaFaq";
import RealCallsBand from "./RealCallsBand";
import Results from "./Results";
import SetupSteps from "./SetupSteps";
import SmoothScroll from "./SmoothScroll";

function Hero({ page }: { page: SearchPage }) {
  return (
    <Section tone="ink" width="full" density="feature" className="overflow-hidden !pt-12 sm:!pt-20" innerClassName="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div>
        <h1 className="text-balance text-4xl font-bold leading-[1.25] tracking-[-0.015em] sm:text-5xl sm:leading-[1.2] lg:text-6xl lg:leading-[1.2]">
          <T v={page.heading} />
        </h1>
        {page.lead && (
          <p className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-white/85 sm:text-2xl sm:leading-relaxed">
            <T v={page.lead} />
          </p>
        )}
        {page.note && (
          <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-white/75">
            <T v={page.note} />
          </p>
        )}
        <Button href="#demo" size="lg" className="mt-8" track={{ event: "cta_click", params: { location: page.path } }}>
          <T v={nav.cta} />
        </Button>
      </div>
      <div className="rounded-3xl bg-cream p-4 sm:p-8">
        <Image src={picture(...split(page.picture))} alt="" width={663} height={420} unoptimized priority className="w-full object-contain" />
      </div>
    </Section>
  );
}

/** "shops-0" to its two parts. */
function split(name: string): [string, number] {
  const [group, row] = name.split("-");
  return [group, Number(row)];
}

/** Every problem and its answer in plain sight, for readers and for search engines. */
function Problems({ ids }: { ids: string[] }) {
  const groups = pains.groups.filter((g) => ids.includes(g.id));
  return (
    <section className="bg-cream py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading>
          <T v={pains.title} />
        </Heading>
        {groups.map((group) => (
          <div key={group.id} className="mt-12 sm:mt-16">
            {groups.length > 1 && (
              <h3 className="border-t border-ink/15 pt-8 text-2xl font-bold leading-[1.35] sm:text-3xl sm:leading-[1.35]">
                <T v={group.name} />
              </h3>
            )}
            <ul className="mt-4 grid lg:grid-cols-3 lg:gap-x-8">
              {group.rows.map((row, i) => (
                <Problem key={row.pain.en} row={row} src={picture(group.id, i)} lazy />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** One search, one page: the answer first, then the proof, then the form. */
export default function SearchLanding({ page }: { page: SearchPage }) {
  const [lang, setLang] = useState<Lang>(page.lang);
  const router = useRouter();
  // The English page's Bangla version is /bangla itself.
  const choose = (next: Lang) => (page.lang === "en" && next === "bn" ? router.push("/bangla") : setLang(next));
  return (
    <LangContext.Provider value={lang}>
      <SmoothScroll />
      <BanglaHeader lang={lang} onLang={choose} />
      <Hero page={page} />
      {page.proof && <Results />}
      {page.proof && <RealCallsBand />}
      <Problems ids={page.pains} />
      <CallRecords />
      <SetupSteps />
      <PriyaFaq />
      <LeadSection />
      <BanglaFooter />
    </LangContext.Provider>
  );
}
