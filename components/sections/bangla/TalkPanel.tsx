"use client";

import { useContext, useEffect, useState } from "react";
import { Mic, Square, Timer, Volume2 } from "lucide-react";
import { call, realCalls, sampleCall, sampleVoice, talk } from "@/lib/data/bangla-copy";
import { LangContext, T } from "./lang";
import type { TalkState, useTalk } from "./useTalk";

const HEADLINE: Partial<Record<TalkState, (typeof talk)[keyof typeof talk]>> = {
  listening: talk.listening,
  blocked: talk.blocked,
  busy: talk.busy,
  closed: talk.closed,
};

const WAITS = [talk.wait1, talk.wait2, talk.wait3];

/** Between the visitor's question and her answer: three soft dots, and words only if it takes long. */
function Waiting({ wait, waits }: Pick<ReturnType<typeof useTalk>, "wait" | "waits">) {
  if (wait === "blank") return null;
  if (wait === "words")
    return (
      <p className="caption-in text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl lg:leading-snug">
        <T v={WAITS[(waits - 1) % WAITS.length]} />
      </p>
    );
  return (
    <div className="caption-in flex h-10 items-center justify-center gap-2.5 lg:justify-start" aria-hidden="true">
      {[0, 200, 400].map((delay) => (
        <span key={delay} className="size-3 rounded-full bg-coral motion-safe:animate-pulse" style={{ animationDelay: `${delay}ms`, animationDuration: "1.2s" }} />
      ))}
    </div>
  );
}

/** It says so when connecting takes longer than people expect. */
const SLOW_LINE_MS = 6000;

function Ringing() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_LINE_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p key={String(slow)} className="caption-in flex items-center justify-center gap-4 text-xl font-semibold leading-snug sm:text-2xl lg:justify-start lg:text-3xl lg:leading-snug">
      <span className="relative size-3 shrink-0" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-coral motion-safe:animate-ping" />
        <span className="absolute inset-0 rounded-full bg-coral" />
      </span>
      <T v={slow ? talk.stillRinging : talk.ringing} />
    </p>
  );
}

/** Below this the clock turns coral: time to finish. */
const SOON_S = 30;

/** What is left of the call, next to the button that ends it. */
function TimeLeft({ left }: { left: number }) {
  const english = useContext(LangContext) === "en";
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <p role="timer" className={`flex min-h-12 items-center gap-2 text-lg font-semibold tabular-nums transition-colors duration-500 ${left <= SOON_S ? "text-coral" : "text-white"}`}>
      <Timer className="size-5" aria-hidden="true" />
      <span>
        <T v={talk.left} /> {english ? clock : clock.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])}
      </span>
    </p>
  );
}

/** One big button to talk, one quiet one to hear the sample call instead. */
export default function TalkPanel({ line, state, reply, wait, waits, ringing, left, audio, speaker, botBox, start, play, end, stopped, still = false }: ReturnType<typeof useTalk> & { still?: boolean }) {
  const english = useContext(LangContext) === "en";
  const busy = state === "opening" || state === "listening" || state === "sample";
  const spoken = sampleCall[line];
  return (
    <>
      <div className={still ? "" : "lg:flex lg:min-h-[13.5rem] lg:items-end"} aria-live={state === "sample" ? "off" : "polite"}>
        {state === "sample" ? (
          <p key={line} className="caption-in text-balance text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl lg:leading-snug">
            <span className="mb-1 block text-base font-medium text-white/75">
              <T v={spoken.who === "agent" ? call.agent : call.customer} />
            </span>
            <span lang="bn">{spoken.bn}</span>
            {english && <span className="mt-1 block text-base font-normal text-white/75">{spoken.en}</span>}
          </p>
        ) : state === "listening" && wait !== "none" ? (
          <Waiting wait={wait} waits={waits} />
        ) : ringing ? (
          <Ringing />
        ) : state === "listening" && reply ? (
          <p key={reply} lang="bn" className="caption-in line-clamp-5 text-balance text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl lg:leading-snug">
            {reply}
          </p>
        ) : (
          <p className="text-balance text-[1.9rem] font-bold leading-[1.2] tracking-[-0.02em] sm:text-4xl lg:text-[3.4rem]">
            <T v={HEADLINE[state] ?? talk.title} />
          </p>
        )}
      </div>
      <div
        className={
          still
            ? "pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 lg:justify-start"
            : "pointer-events-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 max-lg:absolute max-lg:inset-x-0 max-lg:top-[calc(100svh-15.5rem)] lg:mt-8 lg:justify-start"
        }
      >
        <button
          type="button"
          onClick={busy ? end : start}
          className="flex min-h-14 items-center gap-3 rounded-full bg-coral px-7 text-xl font-bold text-ink transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.98]"
        >
          {busy ? <Square className="size-4 fill-current" aria-hidden="true" /> : <Mic className="size-6" strokeWidth={2.5} aria-hidden="true" />}
          <T v={state === "sample" ? realCalls.pause : busy ? talk.end : talk.start} />
        </button>
        {state === "listening" && left !== null && <TimeLeft left={left} />}
        {!busy && (
          <button type="button" onClick={play} className="flex min-h-12 items-center gap-2 text-lg font-semibold underline-offset-8 hover:underline">
            <Volume2 className="size-5" aria-hidden="true" />
            <T v={call.listen} />
          </button>
        )}
        <div ref={botBox} className="empty:hidden" />
      </div>
      <audio ref={speaker} autoPlay />
      <audio ref={audio} data-real-call src={sampleVoice.src} preload="none" onPause={stopped} onEnded={stopped} />
    </>
  );
}
