import { clamp01 } from "./motion";

/** "Talk to Priya" in place of the sample call. Off until her line is open to the public. */
export const PRIYA_TALK = process.env.NEXT_PUBLIC_PRIYA_TALK === "1";

export type Speaker = "nobody" | "visitor" | "agent";

/** What the 3D ball listens to. Read every frame, so it stays outside React. */
export const voice: { who: Speaker; opening: boolean; thinking: boolean; level: () => number } = { who: "nobody", opening: false, thinking: false, level: () => 0 };

export function hush() {
  voice.who = "nobody";
  voice.opening = false;
  voice.thinking = false;
  voice.level = () => 0;
}

let shared: AudioContext | undefined;
/** Browsers only let sound start from a tap, so call this inside one. */
export function audioContext() {
  shared ??= new AudioContext();
  if (shared.state !== "running") void shared.resume();
  return shared;
}

/** How loud a sound is right now, from 0 to 1. */
export function meter(source: AudioNode) {
  const ear = source.context.createAnalyser();
  ear.fftSize = 1024;
  source.connect(ear);
  const wave = new Float32Array(ear.fftSize);
  return () => {
    ear.getFloatTimeDomainData(wave);
    let sum = 0;
    for (const v of wave) sum += v * v;
    // The first bit is room noise.
    return clamp01((Math.sqrt(sum / wave.length) - 0.008) * 6);
  };
}
