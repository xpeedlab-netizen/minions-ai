"use client";

import { useEffect } from "react";
import { cancelFrame, frame } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotionSafe } from "./motion";

let current: Lenis | null = null;

/** Goes straight to a place on the page and drops any glide still running. */
export function jumpTo(top: number) {
  if (current) current.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top });
}

/**
 * Turns stepped mouse-wheel ticks into one continuous glide. It runs on framer's frame loop,
 * so the scroll, the text and the 3D all move in the same frame. Touch keeps the phone's own
 * scrolling, which is already smooth.
 */
export default function SmoothScroll() {
  const reduce = useReducedMotionSafe();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 0.9, anchors: { offset: -64 } });
    current = lenis;
    const tick = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.setup(tick, true);
    return () => {
      current = null;
      cancelFrame(tick);
      lenis.destroy();
    };
  }, [reduce]);
  return null;
}
