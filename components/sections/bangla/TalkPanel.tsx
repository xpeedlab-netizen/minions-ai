"use client";

import { useContext } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { call, realCalls, sampleCall, sampleVoice, talk } from "@/lib/data/bangla-copy";
import { LangContext, T } from "./lang";
import type { TalkState, useTalk } from "./useTalk";

const HEADLINE: Partial<Record<TalkState, (typeof talk)[keyof typeof talk]>> = {
  listening: talk.listening,
  blocked: talk.blocked,
  busy: talk.busy,
  closed: talk.closed,
};

/** One big button to talk, one quiet one to hear the sample call instead. */
export default function TalkPanel({ line, state, reply, audio, speaker, botBox, start, play, end, stopped }: ReturnType<typeof useTalk>) {
  const english = useContext(LangContext) === "en";
  const busy = state === "opening" || state === "listening" || state === "sample";
  const spoken = sampleCall[line];
  return (
    <>
      <div className="lg:flex lg:min-h-[13.5rem] lg:items-end" aria-live={state === "sample" ? "off" : "polite"}>
        {state === "sample" ? (
          <p key={line} className="caption-in text-balance text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl lg:leading-snug">
            <span className="mb-1 block text-base font-medium text-white/75">
              <T v={spoken.who === "agent" ? call.agent : call.customer} />
            </span>
            <span lang="bn">{spoken.bn}</span>
            {english && <span className="mt-1 block text-base font-normal text-white/75">{spoken.en}</span>}
          </p>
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
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 max-lg:absolute max-lg:inset-x-0 max-lg:top-[calc(100svh-15.5rem)] lg:mt-8 lg:justify-start">
        <button
          type="button"
          onClick={busy ? end : start}
          className="flex min-h-14 items-center gap-3 rounded-full bg-coral px-7 text-xl font-bold text-ink transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.98]"
        >
          {busy ? <Square className="size-4 fill-current" aria-hidden="true" /> : <Mic className="size-6" strokeWidth={2.5} aria-hidden="true" />}
          <T v={state === "sample" ? realCalls.pause : busy ? talk.end : talk.start} />
        </button>
        {!busy && (
          <button type="button" onClick={play} className="flex min-h-12 items-center gap-2 text-lg font-semibold underline-offset-8 hover:underline">
            <Volume2 className="size-5" aria-hidden="true" />
            <T v={call.listen} />
          </button>
        )}
        {(state === "idle" || state === "opening") && (
          <p className="w-full text-sm text-white/75 max-lg:text-center">
            <T v={talk.privacy} />
          </p>
        )}
        <div ref={botBox} />
      </div>
      <audio ref={speaker} autoPlay />
      <audio ref={audio} data-real-call src={sampleVoice.src} preload="none" onPause={stopped} onEnded={stopped} />
    </>
  );
}
