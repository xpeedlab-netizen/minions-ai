"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motionValue, type MotionValue } from "framer-motion";
import { inTurn } from "./loadQueue";
import { useReducedMotionSafe } from "./motion";

export type StoryRef = { group: string; row: number };

/** Long enough to read the problem before the agent arrives, about halfway. */
const SECONDS = 7;

/**
 * Loads one 3D layer for a set of cards. Put `layer` over the cards, give the room each scene
 * gets to `spaces`, and each card's own progress to `usePlay`. `items` must be a constant list.
 */
export function useStories(items: StoryRef[]) {
  const layer = useRef<HTMLDivElement>(null);
  const spaces = useRef<(HTMLElement | null)[]>([]);
  const plays = useMemo(() => items.map(() => motionValue(0)), [items]);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const still = useReducedMotionSafe();

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    // A fresh canvas each time: a released one can't be drawn on again.
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full font-body";
    const box = layer.current;
    if (!box) return;
    box.appendChild(canvas);
    inTurn(box, async (pause) => {
      if (gone) return;
      try {
        const { mountStories } = await import("./three/storyCards");
        await pause();
        const cards = items.flatMap((item, i) => {
          const space = spaces.current[i];
          return space ? [{ ...item, space, p: plays[i] }] : [];
        });
        if (gone || !cards.length) return;
        const end = await mountStories(canvas, cards, still, pause);
        if (gone) return end();
        stop = end;
        setState("ready");
      } catch (error) {
        if (gone) return;
        console.warn("3D scenes unavailable:", error);
        setState("failed");
      }
    });
    return () => {
      gone = true;
      stop?.();
      canvas.remove();
    };
  }, [items, plays, still]);

  return { layer, spaces, plays, state };
}

/** Plays a card's story when most of it is on screen. `answered` turns true when the agent steps in. */
export function usePlay(p: MotionValue<number>, delay: number) {
  const card = useRef<HTMLLIElement>(null);
  const still = useReducedMotionSafe();
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    if (still) {
      p.set(1);
      return;
    }
    let run: ReturnType<typeof animate> | undefined;
    const off = p.on("change", (v) => v > 0.5 && setAnswered(true));
    const seen = new IntersectionObserver((entries) => {
      const { intersectionRatio, isIntersecting } = entries[entries.length - 1];
      if (!isIntersecting) {
        // Gone from the screen: ready to play again next time.
        run?.stop();
        run = undefined;
        p.set(0);
      } else if (intersectionRatio >= 0.55 && !run) run = animate(p, 1, { duration: SECONDS, ease: "linear", delay });
    }, { threshold: [0, 0.55] });
    seen.observe(el);
    return () => {
      off();
      run?.stop();
      seen.disconnect();
    };
  }, [p, delay, still]);

  return { card, answered: answered || still };
}
