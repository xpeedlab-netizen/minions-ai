"use client";

import { useContext, useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { CalendarCheck, PackageCheck, PhoneMissed, UserRound } from "lucide-react";
import { records } from "@/lib/data/bangla-copy";
import { VoiceWave } from "./CallPhone";
import Heading from "./Heading";
import { LangContext, T } from "./lang";
import { useGlide, useProgress } from "./motion";
import { toBanglaDigits } from "./submitLead";

const ICONS = { order: PackageCheck, due: CalendarCheck, person: UserRound, missed: PhoneMissed };
const COLOURS = { order: "bg-teal text-white", due: "bg-accent-blue text-white", person: "bg-cream text-ink", missed: "bg-coral text-ink" };

function Record({ p, index, row }: { p: MotionValue<number>; index: number; row: (typeof records.rows)[number] }) {
  const at = 0.34 + index * 0.1;
  const opacity = useTransform(p, [at, at + 0.12], [0, 1]);
  const y = useTransform(p, [at, at + 0.18], [60, 0]);
  const bangla = useContext(LangContext) === "bn";
  const Icon = ICONS[row.kind];
  return (
    <motion.li style={{ opacity, y }} className="flex items-center gap-4 border-t border-white/12 py-5 sm:gap-6 sm:py-7">
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-full sm:size-14 ${COLOURS[row.kind]}`}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="flex-1 text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl lg:leading-snug">
        <T v={row.result} />
      </span>
      <span className="text-lg tabular-nums text-white/75 sm:text-xl">{bangla ? toBanglaDigits(row.time) : row.time}</span>
    </motion.li>
  );
}

/** The day's calls, on a sheet that lifts up to face you as you scroll. */
export default function CallRecords() {
  const sheet = useRef<HTMLDivElement>(null);
  const p = useGlide(useProgress(sheet, ["start 1", "end 0.95"]));
  const rotateX = useTransform(p, [0, 0.75], [34, 0]);
  const scale = useTransform(p, [0, 0.75], [0.86, 1]);
  return (
    <section className="overflow-hidden bg-white py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Heading className="mx-auto max-w-4xl text-center">
          <T v={records.title} />
        </Heading>
        <p className="mx-auto mt-5 max-w-2xl text-balance text-center text-lg leading-relaxed text-ink/75 sm:text-xl">
          <T v={records.lead} />
        </p>
        <div ref={sheet} className="mt-12 [perspective:1400px] sm:mt-16">
          <motion.div style={{ rotateX, scale }} className="origin-bottom rounded-2xl bg-ink px-5 pb-3 pt-6 text-white shadow-[0_60px_90px_-40px_rgba(18,36,42,0.55)] sm:px-10 sm:pb-6 sm:pt-9">
            <div className="flex items-center justify-between pb-6 sm:pb-8">
              <p className="text-lg text-white/75 sm:text-xl">
                <T v={records.label} />
                <span className="block text-base">
                  <T v={records.includes} />
                </span>
              </p>
              <VoiceWave className="h-10 sm:h-12" />
            </div>
            <ul>
              {records.rows.map((row, i) => (
                <Record key={row.time} p={p} index={i} row={row} />
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
