"use client";

import { useContext, useRef, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { call, realCalls, type RealCallClip } from "@/lib/data/bangla-copy";
import { LangContext, T, useText } from "./lang";
import { useGlide, useProgress } from "./motion";
import { toBanglaDigits } from "./submitLead";

/** 0:14, in the page's own digits. */
function Clock({ seconds }: { seconds: number }) {
  const bangla = useContext(LangContext) === "bn";
  const time = `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  return <>{bangla ? toBanglaDigits(time) : time}</>;
}

/** The clip's own waveform. Click or use the arrow keys to move through the call. */
function Waveform({ clip, progress, onSeek }: { clip: RealCallClip; progress: number; onSeek: (to: number) => void }) {
  const text = useText();
  const box = useRef<HTMLDivElement>(null);
  const p = useGlide(useProgress(box, ["start 1", "start 0.55"]));
  const scaleY = useTransform(p, [0, 1], [0.06, 1]);
  return (
    <div ref={box} className="relative h-28 sm:h-40">
      <motion.div style={{ scaleY }} className="flex size-full items-center gap-[2px] sm:gap-1" aria-hidden="true">
        {clip.peaks.map((peak, i) => (
          <span
            key={i}
            className={`flex-1 rounded-full transition-colors duration-150 ${i / clip.peaks.length < progress ? "bg-coral" : "bg-white/35"}`}
            style={{ height: `${peak}%` }}
          />
        ))}
      </motion.div>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(progress * 100)}
        onChange={(e) => onSeek(Number(e.target.value) / 100)}
        aria-label={text(clip.title)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </div>
  );
}

function Captions({ clip, time }: { clip: RealCallClip; time: number }) {
  const english = useContext(LangContext) === "en";
  const current = clip.captions.findLastIndex((c) => time >= c.at);
  const line = clip.captions[Math.max(0, current)];
  const isAgent = line.who === "agent";
  return (
    <div className="flex min-h-28 items-end">
      <p
        key={line.at}
        className={`caption-in max-w-[88%] rounded-2xl px-5 py-3 text-xl leading-snug sm:text-2xl ${
          isAgent ? "rounded-bl-md bg-ink text-white" : "ml-auto rounded-br-md bg-white text-ink"
        }`}
      >
        <span className="mb-0.5 block text-[15px] font-semibold opacity-75">
          <T v={isAgent ? call.agent : call.dealer} />
        </span>
        <span lang="bn">{line.bn}</span>
        {english && <span className="mt-1 block text-base opacity-80">{line.en}</span>}
      </p>
    </div>
  );
}

export default function RealCall({ clip }: { clip: RealCallClip }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    // One call at a time.
    document.querySelectorAll<HTMLAudioElement>("audio[data-real-call]").forEach((other) => {
      if (other !== el) other.pause();
    });
    if (el.paused) el.play().catch(() => setPlaying(false));
    else el.pause();
  };

  const seek = (to: number) => {
    const el = audio.current;
    if (el?.duration) el.currentTime = to * el.duration;
  };

  return (
    <article className="grid gap-6 py-12 lg:grid-cols-[1fr_1.7fr] lg:items-center lg:gap-16 lg:py-16">
      <div>
        <h3 className="text-balance text-3xl font-bold leading-snug sm:text-4xl sm:leading-snug">
          <T v={clip.title} />
        </h3>
        <p className="mt-3 text-pretty text-lg leading-relaxed text-white/85">
          <T v={clip.note} />
        </p>
      </div>
      <div className="min-w-0">
        <Captions clip={clip} time={time} />
        <div className="mt-5 flex items-center gap-5 sm:gap-8">
          <button
            type="button"
            onClick={toggle}
            className="flex size-18 shrink-0 items-center justify-center rounded-full bg-coral text-ink shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out hover:scale-105 active:scale-95 sm:size-24"
          >
            {playing ? <Pause className="size-8 sm:size-10" aria-hidden="true" /> : <Play className="ml-1 size-8 sm:size-10" aria-hidden="true" />}
            <span className="sr-only">
              <T v={playing ? realCalls.pause : realCalls.play} />
              {": "}
              <T v={clip.title} />
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <Waveform clip={clip} progress={length ? time / length : 0} onSeek={seek} />
            <p className="mt-2 flex justify-between text-base tabular-nums text-white/85">
              <span><Clock seconds={time} /></span>
              <span><Clock seconds={clip.seconds} /></span>
            </p>
          </div>
        </div>
      </div>
      <audio
        ref={audio}
        data-real-call
        src={clip.src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setTime(0)}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime);
          setLength(e.currentTarget.duration);
        }}
      />
    </article>
  );
}
