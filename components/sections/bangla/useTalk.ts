"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationFrame, useMotionValue, useMotionValueEvent, type MotionValue } from "framer-motion";
import { sampleCall } from "@/lib/data/bangla-copy";
import { callProgressAt, spans } from "./callTiming";
import { callPriya, LineError, readyBotCheck, type Trouble } from "./priyaLine";
import { whenResting } from "./scroll";
import { audioContext, hush, meter, voice } from "./talkSound";

export type TalkState = "idle" | "opening" | "listening" | "blocked" | Trouble | "sample";

/** The part of the hero's scroll in which the ball is on screen. */
const HERE = [0.2, 0.68] as const;

/** Louder than this from her side, and it is her turn on the ball. */
const HER_TURN = 0.04;

/** A live talk with Priya, and the sample call as the backup when the mic is off or she cannot be reached. */
export function useTalk(p: MotionValue<number>) {
  const [state, setState] = useState<TalkState>("idle");
  const [line, setLine] = useState(0);
  const said = useMotionValue(0);
  const audio = useRef<HTMLAudioElement>(null);
  const sampleLevel = useRef<(() => number) | null>(null);
  const [reply, setReply] = useState("");
  const speaker = useRef<HTMLAudioElement>(null);
  const botBox = useRef<HTMLDivElement>(null);
  const phone = useRef<{ hangUp: AbortController; nodes: AudioNode[]; mic?: MediaStream; hers?: () => number; theirs?: () => number } | null>(null);
  const turn = useRef(0);
  const near = useRef(false);

  const end = useCallback((next: TalkState = "idle") => {
    turn.current++;
    const last = phone.current;
    phone.current = null;
    last?.hangUp.abort();
    last?.nodes.forEach((node) => node.disconnect());
    last?.mic?.getTracks().forEach((track) => track.stop());
    if (speaker.current) speaker.current.srcObject = null;
    audio.current?.pause();
    hush();
    setState(next);
  }, []);

  const start = async () => {
    end("opening");
    const mine = turn.current;
    const now = { hangUp: new AbortController(), nodes: [] as AudioNode[] } as NonNullable<typeof phone.current>;
    phone.current = now;
    setReply("");
    voice.opening = true;
    document.querySelectorAll<HTMLAudioElement>("audio[data-real-call]").forEach((other) => other.pause());
    const context = audioContext();
    const listenTo = (stream: MediaStream) => {
      const source = context.createMediaStreamSource(stream);
      now.nodes.push(source);
      return meter(source);
    };
    try {
      now.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      if (mine === turn.current) end("blocked");
      return;
    }
    if (mine !== turn.current) return now.mic.getTracks().forEach((track) => track.stop());
    now.theirs = listenTo(now.mic);
    try {
      await callPriya({
        mic: now.mic,
        botBox: botBox.current!,
        signal: now.hangUp.signal,
        onVoice: (stream) => {
          if (mine !== turn.current || !speaker.current) return;
          speaker.current.srcObject = stream;
          void speaker.current.play().catch(() => {});
          now.hers = listenTo(stream);
        },
        onSaid: setReply,
        onEnd: () => mine === turn.current && end(),
      });
      if (mine !== turn.current) return;
      voice.opening = false;
      setState("listening");
    } catch (error) {
      if (mine === turn.current) end(error instanceof LineError ? error.why : "closed");
    }
  };

  const play = async () => {
    const el = audio.current;
    if (!el) return;
    end("sample");
    const mine = turn.current;
    document.querySelectorAll<HTMLAudioElement>("audio[data-real-call]").forEach((other) => other !== el && other.pause());
    if (!sampleLevel.current) {
      // An audio element can be tapped only once, and then has to be led to the speakers by hand.
      const source = audioContext().createMediaElementSource(el);
      source.connect(source.context.destination);
      sampleLevel.current = meter(source);
    } else audioContext();
    el.currentTime = 0;
    said.set(0);
    setLine(0);
    voice.level = sampleLevel.current;
    try {
      await el.play();
    } catch {
      if (mine === turn.current) end();
    }
  };

  useAnimationFrame(() => {
    if (state === "listening" && phone.current) {
      const { hers, theirs } = phone.current;
      const talking = (hers?.() ?? 0) > HER_TURN;
      voice.who = talking ? "agent" : "visitor";
      voice.level = (talking ? hers : theirs) ?? voice.level;
      return;
    }
    if (state !== "sample" || !audio.current) return;
    const at = callProgressAt(audio.current.currentTime);
    said.set(at);
    const now = Math.max(0, spans.findLastIndex(({ from }) => from <= at + 0.0001));
    voice.who = sampleCall[now].who === "agent" ? "agent" : "visitor";
    setLine(now);
  });

  // Scrolling away hangs up, so a mic is never left open out of sight.
  useMotionValueEvent(p, "change", (at) => {
    const away = at < HERE[0] || at > HERE[1];
    if (!away && !near.current) {
      near.current = true;
      // Not in the middle of a swipe, where loading it would show as a stutter. Asked for again at the tap.
      whenResting(() => readyBotCheck().catch(() => {}));
    }
    if (state !== "idle" && away) end();
  });
  useEffect(() => () => end(), [end]);

  /** The recording stopped: at its end, or because another one started. */
  const stopped = () => {
    if (state === "sample" && audio.current?.paused) end();
  };
  return { state, line, said, reply, audio, speaker, botBox, start, play, end: () => end(), stopped };
}
