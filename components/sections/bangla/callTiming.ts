import { sampleCall, sampleVoice } from "@/lib/data/bangla-copy";

const counts = sampleCall.map((line) => line.bn.split(" ").length);
/** Where each line of the sample call starts and stops, from 0 to 1, by its number of words. */
const lengths = counts.map((count) => count + 3);
const total = lengths.reduce((a, b) => a + b, 0);
export const spans = lengths.map((length, i) => {
  const from = lengths.slice(0, i).reduce((a, b) => a + b, 0);
  return { from: from / total, to: (from + length - 3) / total };
});

/** How far into the call a line is, from 0 to 1, once this many of its words are said. */
export function saidAt(line: number, words: number) {
  const { from, to } = spans[line];
  return from + ((to - from) * words) / counts[line];
}

/** [seconds, how far into the call]: every word of the recording, so the pictures can follow it. */
const marks: [number, number][] = [
  [0, 0],
  ...sampleVoice.words.flatMap((starts, line) => starts.map((at, word): [number, number] => [at, saidAt(line, word)])),
  [sampleVoice.seconds - 0.6, spans[spans.length - 1].to],
  [sampleVoice.seconds, 1],
];

export function callProgressAt(seconds: number) {
  const next = marks.findIndex(([at]) => at > seconds);
  if (next < 1) return next === 0 ? 0 : 1;
  const [a, from] = marks[next - 1];
  const [b, to] = marks[next];
  return from + ((to - from) * (seconds - a)) / (b - a);
}

/** The second at which the line being said at this point of the call begins. */
export function lineStart(progress: number) {
  const line = spans.findLastIndex(({ from }) => from <= progress + 0.0001);
  return line < 1 ? 0 : sampleVoice.words[line][0] - 0.05;
}
