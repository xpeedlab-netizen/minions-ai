"use client";

import type { RefObject } from "react";
import { Square, Volume2 } from "lucide-react";
import { call, realCalls } from "@/lib/data/bangla-copy";
import { T } from "./lang";
import { useSpokenCall } from "./useSpokenCall";

/** Plays and stops the sample call. Inside the moving hero the page follows the voice. */
export default function ListenButton({ section, talk, inCard = false, className = "" }: { section?: RefObject<HTMLElement | null>; talk?: readonly [number, number]; inCard?: boolean; className?: string }) {
  const { audio, playing, toggle, paused, src } = useSpokenCall(section, talk);
  const Icon = playing ? Square : Volume2;
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <button
        type="button"
        onClick={toggle}
        className={`pointer-events-auto relative flex min-h-12 items-center gap-2.5 rounded-full bg-coral text-lg font-bold text-ink transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.98] ${inCard ? "px-5 max-[359px]:px-3.5 max-[359px]:text-base lg:px-6" : "px-6"}`}
      >
        <Icon className={playing ? "size-4 fill-current" : "size-5"} strokeWidth={2.5} aria-hidden="true" />
        <T v={playing ? realCalls.pause : call.listen} />
      </button>
      <audio ref={audio} data-real-call src={src} preload="none" onPause={paused} onEnded={paused} />
    </div>
  );
}
