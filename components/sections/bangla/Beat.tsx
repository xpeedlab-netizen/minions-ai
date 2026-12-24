"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/** Fades and drifts through the middle of its slice of the scroll. `leave` is how far up it goes on the way out, `fade` the longest a fade may take. */
export default function Beat({ p, from, to, stay, leave = 56, fade = 0.035, className = "", children }: { p: MotionValue<number>; from: number; to: number; stay?: boolean; leave?: number; fade?: number; className?: string; children: ReactNode }) {
  const edge = Math.min(fade, (to - from) / 3);
  const opacity = useTransform(p, [from, from + edge, to - edge, to], [0, 1, 1, stay ? 1 : 0]);
  const y = useTransform(p, [from, from + edge * 1.6, to - edge * 1.6, to], [56, 0, 0, stay ? 0 : -leave]);
  const visibility = useTransform(p, (v) => (v < from || (!stay && v > to) ? "hidden" : "visible"));
  return (
    <motion.div style={{ opacity, y, visibility }} className={className}>
      {children}
    </motion.div>
  );
}
