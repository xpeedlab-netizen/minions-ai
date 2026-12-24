"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { call, sampleCall, type CallLine } from "@/lib/data/bangla-copy";
import { spans } from "./callTiming";
import { LangContext, T } from "./lang";

const BARS = [0.3, 0.55, 0.85, 0.45, 1, 0.65, 0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.35, 0.7, 0.95, 0.5, 0.75, 0.4, 0.6, 0.3];

export function VoiceWave({ className = "h-10" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-[3px] ${className}`} aria-hidden="true">
      {BARS.map((height, i) => (
        <span
          key={i}
          className="voice-bar w-[3px] rounded-full bg-coral"
          style={{ height: `${height * 100}%`, animationDelay: `${(i * 137) % 900}ms` }}
        />
      ))}
    </div>
  );
}

function Word({ word, p, at }: { word: string; p: MotionValue<number>; at: number }) {
  const opacity = useTransform(p, [at, at + 0.025], [0.15, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

function Bubble({ line, index, p }: { line: CallLine; index: number; p: MotionValue<number> }) {
  const english = useContext(LangContext) === "en";
  const { from, to } = spans[index];
  const start = Math.max(0, from - 0.03);
  const opacity = useTransform(p, [start, start + 0.03], [index ? 0 : 1, 1]);
  const y = useTransform(p, [start, start + 0.05], [index ? 24 : 0, 0]);
  const words = line.bn.split(" ");
  const isAgent = line.who === "agent";
  return (
    <motion.li
      style={{ opacity, y }}
      className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-left ${
        isAgent ? "self-start rounded-bl-md bg-white/12 text-white" : "self-end rounded-br-md bg-cream text-ink"
      }`}
    >
      <span className="sr-only">
        <T v={isAgent ? call.agent : call.customer} />:{" "}
      </span>
      <p lang="bn" className="text-[17px] leading-snug">
        {words.map((word, i) => (
          <Word key={i} word={word} p={p} at={from + ((to - from) * i) / words.length} />
        ))}
      </p>
      {english && <p className={`mt-1 text-[15px] leading-snug ${isAgent ? "text-white/75" : "text-ink/75"}`}>{line.en}</p>}
    </motion.li>
  );
}

/** The agent's phone. The call plays as `p` goes from 0 to 1, and older lines slide up out of view. */
export default function CallPhone({ p }: { p: MotionValue<number> }) {
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [hidden, setHidden] = useState(0);
  const y = useTransform(p, [0.42, 0.82], [0, -hidden]);

  useEffect(() => {
    const measure = () => {
      if (view.current && list.current) setHidden(Math.max(0, list.current.offsetHeight - view.current.clientHeight));
    };
    const observer = new ResizeObserver(measure);
    if (view.current) observer.observe(view.current);
    if (list.current) observer.observe(list.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex h-full flex-col rounded-[44px] border-[7px] border-[#24393f] bg-ink px-4 pb-5 pt-4 text-white shadow-[0_40px_80px_-20px_rgba(10,40,45,0.55)]">
      <div className="mx-auto h-6 w-24 rounded-full bg-black/40" aria-hidden="true" />
      <div className="mt-4 flex items-center justify-between px-1">
        <div className="text-left leading-tight">
          <p className="text-lg font-semibold">
            <T v={call.agent} />
          </p>
        </div>
        <VoiceWave />
      </div>
      <div ref={view} className="mt-4 min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(transparent,#000_16px)]">
        <motion.ol ref={list} style={{ y }} className="flex flex-col gap-2.5 pt-3">
          {sampleCall.map((line, i) => (
            <Bubble key={i} line={line} index={i} p={p} />
          ))}
        </motion.ol>
      </div>
    </div>
  );
}
