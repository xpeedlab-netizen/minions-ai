"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { useAnimationFrame, useMotionValue, useScroll, useTransform, type MotionValue } from "framer-motion";
import { isGliding } from "./scroll";

/** Starts false, like the server, then follows the browser. */
function useMedia(media: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const query = window.matchMedia(media);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    [media],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(media).matches, () => false);
}

/** framer's useReducedMotion is already true on the first client render, which breaks
 *  hydration here because it changes the markup. This one starts false, like the server. */
export function useReducedMotionSafe() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/** 0 to 1 as the element passes through the screen. Reduced motion gets the finished picture. */
export function useProgress(ref: RefObject<HTMLElement | null>, offset: Offset): MotionValue<number> {
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  // Read through a function on purpose: framer hands opacity on a raw scroll value to the
  // browser, which then fades back to the start after the last keyframe of a partial range.
  const live = useTransform(scrollYProgress, (v) => v);
  const finished = useMotionValue(1);
  return reduce ? finished : live;
}

/**
 * The same progress with a little weight to it: it glides after the scroll and settles softly.
 * This is what makes touch flicks look filmed instead of jumpy. The wheel is already smoothed
 * once, so there it follows closely: twice smoothed feels like it trails behind the hand.
 * `touch` is how closely it follows a finger.
 */
export function useGlide(p: MotionValue<number>, touch = 9) {
  const glide = useMotionValue(p.get());
  useAnimationFrame((_, delta) => {
    const gap = p.get() - glide.get();
    if (gap === 0) return;
    const pull = isGliding() ? 26 : touch;
    const next = Math.abs(gap) < 0.00004 ? p.get() : glide.get() + gap * (1 - Math.exp((-Math.min(delta, 50) / 1000) * pull));
    glide.set(next);
  });
  return glide;
}

/** One slice of a longer progress, as its own 0 to 1. */
export function useSlice(p: MotionValue<number>, from: number, to: number) {
  return useTransform(p, [from, to], [0, 1]);
}

/** A curve through points, each with its own speed there. Speed 0 is a standstill, with no jolt before or after. */
export function paced(points: [at: number, value: number, speed: number][]) {
  return (x: number) => {
    const i = Math.max(1, points.findIndex(([at]) => x <= at));
    const [x0, y0, v0] = points[i - 1];
    const [x1, y1, v1] = points[i];
    const d = x1 - x0;
    const t = (x - x0) / d;
    const u = 1 - t;
    return y0 * u * u * (1 + 2 * t) + v0 * d * t * u * u + y1 * t * t * (3 - 2 * t) - v1 * d * t * t * u;
  };
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** The widest spacing, up to 44px, at which every row of dots fits the box. */
export function fitGap(total: number, w: number, h: number) {
  let gap = Math.min(44, Math.sqrt((w * h) / total));
  while (gap > 1 && Math.ceil(Math.ceil(total) / Math.max(1, Math.floor(w / gap))) * gap > h) gap *= 0.99;
  return gap;
}

export type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number, seconds: number) => void;

/**
 * Redraws every frame, but only while the canvas is on screen. Reduced motion draws once per
 * resize. `still` names the current picture: while it stays the same, frames are skipped.
 * Return null from it to keep drawing.
 */
export function useCanvas(draw: Draw, still?: () => number | null) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ draw, still });
  const reduce = useReducedMotionSafe();

  useEffect(() => {
    latest.current = { draw, still };
  }, [draw, still]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let frame = 0;
    let width = 0;
    let height = 0;
    let shown: number | null = null;

    const paint = (ms: number) => {
      ctx.clearRect(0, 0, width, height);
      latest.current.draw(ctx, width, height, ms / 1000);
    };
    const loop = (ms: number) => {
      const picture = latest.current.still?.() ?? null;
      if (picture === null || picture !== shown) paint(ms);
      shown = picture;
      frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint(0);
    });
    const seen = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[entries.length - 1].isIntersecting && !reduce) frame = requestAnimationFrame(loop);
    });
    resize.observe(el);
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, [reduce]);

  return canvas;
}
