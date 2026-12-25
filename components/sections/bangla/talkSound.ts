import { clamp01 } from "./motion";

/** "Talk to Priya" in place of the sample call. Off until her line is open to the public. */
export const PRIYA_TALK = process.env.NEXT_PUBLIC_PRIYA_TALK === "1";

export type Speaker = "nobody" | "visitor" | "agent";

/** What the 3D ball listens to. Read every frame, so it stays outside React. */
export const voice: { who: Speaker; opening: boolean; thinking: boolean; level: () => number; ring: () => number } = {
  who: "nobody",
  opening: false,
  thinking: false,
  level: () => 0,
  ring: () => 0,
};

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

/** Two short rings, then a pause, in seconds. */
const RING = { every: 3, beats: [0, 0.6], length: 0.4 };

/** How far into a ring it is: 0 in the silence, 1 at its loudest. */
export function ringAt(seconds: number) {
  const at = seconds % RING.every;
  const beat = RING.beats.find((from) => at >= from && at < from + RING.length);
  return beat === undefined ? 0 : Math.sqrt(Math.max(0, Math.sin((Math.PI * (at - beat)) / RING.length)));
}

/** Rings softly, and lets the ball beat with it, until the function it gives back is called. */
export function startRinging() {
  const context = audioContext();
  const buffer = context.createBuffer(1, context.sampleRate * RING.every, context.sampleRate);
  const wave = buffer.getChannelData(0);
  for (let i = 0; i < wave.length; i++) {
    const t = i / context.sampleRate;
    wave[i] = ringAt(t) * (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 480 * t)) * 0.5;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const volume = context.createGain();
  volume.gain.value = 0.07;
  source.connect(volume).connect(context.destination);
  const from = context.currentTime;
  source.start();
  const beat = () => ringAt(Math.max(0, context.currentTime - from));
  voice.ring = beat;
  return () => {
    // Faded, because a sound cut short clicks.
    volume.gain.setTargetAtTime(0, context.currentTime, 0.02);
    source.stop(context.currentTime + 0.15);
    if (voice.ring === beat) voice.ring = () => 0;
  };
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
