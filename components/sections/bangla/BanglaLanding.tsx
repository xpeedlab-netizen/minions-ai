"use client";

import { useEffect, useState } from "react";
import { pageTitle, type Lang } from "@/lib/data/bangla-copy";
import { LangContext } from "./lang";
import BanglaHeader from "./BanglaHeader";
import BanglaHero from "./BanglaHero";
import JobsScene from "./JobsScene";
import Results from "./Results";
import RealCallsBand from "./RealCallsBand";
import PainPicker from "./PainPicker";
import CallRecords from "./CallRecords";
import SetupSteps from "./SetupSteps";
import PriyaFaq from "./PriyaFaq";
import LeadSection from "./LeadSection";
import BanglaFooter from "./BanglaFooter";
import SmoothScroll from "./SmoothScroll";

export default function BanglaLanding() {
  const [lang, setLang] = useState<Lang>("bn");
  useEffect(() => {
    document.title = `${pageTitle[lang]} | Minions.AI`;
  }, [lang]);
  return (
    <LangContext.Provider value={lang}>
      <SmoothScroll />
      <BanglaHeader lang={lang} onLang={setLang} />
      <BanglaHero />
      <Results />
      <JobsScene />
      <RealCallsBand />
      <PainPicker />
      <CallRecords />
      <SetupSteps />
      <PriyaFaq />
      <LeadSection />
      <BanglaFooter />
    </LangContext.Provider>
  );
}
