import { isResting } from "./scroll";

/**
 * Building a 3D scene keeps the browser busy, and a busy browser can't scroll. So scenes are
 * built one at a time, in small pieces, and mostly while the page rests. If the visitor never
 * stops, pieces come with a gap between them, and without one just before the scene is seen.
 */

/** Lets the browser draw, then comes back when it is a good moment for the next piece. */
export type Pause = () => Promise<void>;

type Job = { el: HTMLElement; start: () => void };

const waiting: Job[] = [];
let running: Job | null = null;

/** Milliseconds between two pieces while the page moves. */
const GAP = 110;

/** Within this many screens of being seen. */
function isWithin(el: HTMLElement, screens: number) {
  const { top, bottom } = el.getBoundingClientRect();
  return top < window.innerHeight * (1 + screens) && bottom > -window.innerHeight * screens;
}

/** True while a scene is being built, when slow frames say nothing about the device. */
export const isBuilding = () => running !== null;

const afterPaint = () => new Promise<void>((go) => requestAnimationFrame(() => setTimeout(go)));

const pause: Pause = async () => {
  const from = performance.now();
  const some = (screens: number) => [running, ...waiting].some((job) => job && isWithin(job.el, screens));
  do await afterPaint();
  while (!isResting() && !some(0.5) && !(performance.now() - from > GAP && some(4)));
};

function next() {
  if (running || !waiting.length) return;
  const at = Math.max(0, waiting.findIndex((job) => isWithin(job.el, 2)));
  [running] = waiting.splice(at, 1);
  running.start();
}

/** Runs `build` when its turn comes. The nearest scene goes first. */
export async function inTurn<T>(el: HTMLElement, build: (pause: Pause) => Promise<T>): Promise<T> {
  await new Promise<void>((start) => {
    waiting.push({ el, start });
    next();
  });
  try {
    await pause();
    return await build(pause);
  } finally {
    running = null;
    next();
  }
}
