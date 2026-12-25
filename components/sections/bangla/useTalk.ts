"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationFrame, useMotionValue, useMotionValueEvent, type MotionValue } from "framer-motion";
import { sampleCall } from "@/lib/data/bangla-copy";
import { callProgressAt, spans } from "./callTiming";
import { callPriya, LineError, readyBotCheck, type Trouble } from "./priyaLine";
import { whenResting } from "./scroll";
import { audioContext, hush, meter, startRinging, voice } from "./talkSound";
import { makeTurns, THEIR_TURN, type Turn } from "./turns";

export type TalkState = "idle" | "opening" | "listening" | "blocked" | Trouble | "sample";

/** The part of the hero's scroll in which the ball is on screen. */
const HERE = [0.2, 0.68] as const;

/** Her first words should be on the screen this long after her voice. If they are not, stop saying that it rings. */
const GREETING_MS = 1500;

/** Her server counts whole seconds, and its answer takes a moment: smaller differences are nothing. */
const CLOCK_OFF_MS = 2000;

/** What stands in for her last words between the visitor's question and her answer. */
export type Wait = "none" | "blank" | "dots" | "words";

/** A live talk with Priya, and the sample call as the backup when the mic is off or she cannot be reached. */
export function useTalk(p: MotionValue<number>) {
  const [state, setState] = useState<TalkState>("idle");
  const [line, setLine] = useState(0);
  const said = useMotionValue(0);
  const audio = useRef<HTMLAudioElement>(null);
  const sampleLevel = useRef<(() => number) | null>(null);
  const [reply, setReply] = useState("");
  const [wait, setWait] = useState<Wait>("none");
  const [waits, setWaits] = useState(0);
  const [ringing, setRinging] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const closesAt = useRef<number | null>(null);
  const whose = useRef<{ next: ReturnType<typeof makeTurns>; now: Turn }>({ next: makeTurns(), now: "visitor" });
  const speaker = useRef<HTMLAudioElement>(null);
  const botBox = useRef<HTMLDivElement>(null);
  const phone = useRef<{ hangUp: AbortController; nodes: AudioNode[]; mic?: MediaStream; quiet?: () => void; hers?: () => number; theirs?: () => number } | null>(null);
  const turn = useRef(0);
  const near = useRef(false);

  const end = useCallback((next: TalkState = "idle") => {
    turn.current++;
    const last = phone.current;
    phone.current = null;
    last?.hangUp.abort();
    last?.quiet?.();
    last?.nodes.forEach((node) => node.disconnect());
    last?.mic?.getTracks().forEach((track) => track.stop());
    if (speaker.current) speaker.current.srcObject = null;
    audio.current?.pause();
    hush();
    setWait("none");
    setRinging(false);
    closesAt.current = null;
    setLeft(null);
    setState(next);
  }, []);

  const start = async () => {
    end("opening");
    const mine = turn.current;
    const now = { hangUp: new AbortController(), nodes: [] as AudioNode[] } as NonNullable<typeof phone.current>;
    phone.current = now;
    setReply("");
    whose.current = { next: makeTurns(), now: "visitor" };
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
    now.quiet = startRinging();
    setRinging(true);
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
        onSaid: (text) => {
          setReply(text);
          setWait("none");
          setRinging(false);
        },
        onLeft: (seconds) => {
          // Her server is asked every 700 ms: the clock runs here, and is put right only when it is off.
          const at = performance.now() + seconds * 1000;
          if (closesAt.current === null || Math.abs(closesAt.current - at) > CLOCK_OFF_MS) closesAt.current = at;
        },
        onEnd: () => mine === turn.current && end(),
      });
      if (mine !== turn.current) return;
      // Before her greeting, so the mic does not send her the ringing.
      now.quiet();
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

  /** Her old words go as soon as the visitor has finished, which is how they see that they were heard. */
  const turned = (from: Turn, to: Turn) => {
    if (to === "agent") {
      const mine = turn.current;
      setTimeout(() => mine === turn.current && setRinging(false), GREETING_MS);
    } else if (to === "thinking") setWait("dots");
    else if (to === "slow") {
      setWaits((n) => n + 1);
      setWait("words");
    } else if (to === "visitor" && (from === "thinking" || from === "slow")) {
      // They went on talking; or nothing came, and her last words are still the ones to answer.
      const speaking = (phone.current?.theirs?.() ?? 0) > THEIR_TURN;
      setWait(speaking ? "blank" : "none");
    }
  };

  useAnimationFrame((time) => {
    if (state === "listening" && phone.current) {
      if (closesAt.current !== null) setLeft(Math.max(0, Math.ceil((closesAt.current - performance.now()) / 1000)));
      const { hers, theirs } = phone.current;
      const from = whose.current.now;
      const to = whose.current.next(time, hers?.() ?? 0, theirs?.() ?? 0);
      whose.current.now = to;
      const talking = to === "agent";
      voice.who = talking ? "agent" : "visitor";
      voice.thinking = to === "thinking" || to === "slow";
      voice.level = (talking ? hers : theirs) ?? voice.level;
      if (from !== to) turned(from, to);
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
  return { state, line, said, reply, wait, waits, ringing, left, audio, speaker, botBox, start, play, end: () => end(), stopped };
}
