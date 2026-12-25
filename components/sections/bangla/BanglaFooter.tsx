"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { Phone } from "lucide-react";
import { footer, hero } from "@/lib/data/bangla-copy";
import { pageLinks } from "@/lib/data/bangla-pages";
import { SITE_PHONE_NUMBER, SITE_PHONE_TEL } from "@/lib/data/placeholders";
import Heading from "./Heading";
import { T } from "./lang";
import { useGlide, useProgress } from "./motion";

/** How many pixels each ridge climbs as the footer scrolls in, far to near.
 *  The pictures come from scripts/render-bangla-hills.cjs. */
const CLIMB = [30, 60, 95, 140, 200];

function Ridge({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const y = useTransform(progress, [0, 1], [CLIMB[index], 0]);
  return (
    <motion.div style={{ y }} className="absolute inset-0 will-change-transform">
      <Image src={`/images/illustrations/bangla-hills/${index}.webp`} alt="" fill sizes="max(100vw, 62rem)" />
    </motion.div>
  );
}

/* -mb-16 cancels the space <body> keeps on phones for the shared sticky bar, which is hidden here. */
export default function BanglaFooter() {
  const box = useRef<HTMLElement>(null);
  const progress = useGlide(useProgress(box, ["start end", "end end"]));
  const link = "flex min-h-[44px] min-w-[44px] items-center text-white/85 hover:text-white";
  return (
    <footer ref={box} className="relative isolate -mb-16 flex min-h-[max(38rem,min(36vw+17rem,100svh-4rem))] flex-col overflow-hidden bg-cream md:mb-0">
      <div className="absolute bottom-0 left-1/2 -z-10 aspect-[2400/1100] w-[max(100%,62rem)] -translate-x-1/2" aria-hidden="true">
        {CLIMB.map((_, i) => (
          <Ridge key={i} index={i} progress={progress} />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-ink from-25% to-transparent" />
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pt-16 text-center sm:px-6 sm:pt-20 lg:px-8">
        <Heading>
          <T v={hero.title} />
        </Heading>
        <p className="mt-4 text-balance text-lg text-ink/75 sm:text-xl">
          <T v={footer.line} />
        </p>
        <a
          href={`tel:${SITE_PHONE_TEL}`}
          className="mt-7 inline-flex min-h-14 items-center gap-3 rounded-full bg-white py-2 pl-2 pr-6 text-lg font-bold text-ink shadow-lg transition-transform duration-150 ease-out hover:scale-[1.03] active:scale-[0.98]"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-ink text-white">
            <Phone className="size-5" aria-hidden="true" />
          </span>
          {SITE_PHONE_NUMBER}
        </a>
      </div>
      <div className="mx-auto mt-auto flex w-full max-w-6xl flex-col gap-x-8 px-4 pb-6 text-white sm:px-6 md:flex-row md:items-center lg:px-8">
        <span className="flex min-h-[44px] items-center text-2xl font-extrabold md:mr-auto">
          Minions<span className="text-crew-rex-on-dark">.AI</span>
        </span>
        <span className="flex min-h-[44px] items-center text-white/85"><T v={footer.address} /></span>
        <div className="flex flex-wrap gap-x-8 md:mr-20">
          {pageLinks.map((page) => (
            <Link key={page.href} href={page.href} className={link}><T v={page.label} /></Link>
          ))}
          <Link href="/privacy" className={link}><T v={footer.privacy} /></Link>
          <Link href="/terms" className={link}><T v={footer.terms} /></Link>
        </div>
      </div>
    </footer>
  );
}
