"use client";

import { useEffect } from "react";
import { cancelFrame, frame } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotionSafe } from "./motion";
import { makeWheelRest, TOUCH_REST } from "./restStop";
import { setWheel, watchScroll } from "./scroll";

/**
 * Turns stepped mouse-wheel ticks into one continuous glide. It runs on framer's frame loop,
 * so the scroll, the text and the 3D all move in the same frame. Touch keeps the phone's own
 * scrolling, which is already smooth.
 */
export default function SmoothScroll() {
  const reduce = useReducedMotionSafe();
  useEffect(watchScroll, []);
  useEffect(() => {
    if (reduce) return;
    const root = document.documentElement;
    const lenis: Lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 0.9, anchors: { offset: -64 }, virtualScroll: makeWheelRest(() => lenis) });
    root.classList.add(...TOUCH_REST);
    setWheel(lenis);
    const tick = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.setup(tick, true);
    return () => {
      root.classList.remove(...TOUCH_REST);
      setWheel(null);
      cancelFrame(tick);
      lenis.destroy();
    };
  }, [reduce]);
  return null;
}
