"use client";

import { useContext, useEffect, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";
import type { Lang } from "@/lib/data/bangla-copy";
import { LangContext } from "./lang";

export type Mount = (canvas: HTMLCanvasElement, progress: MotionValue<number>, lang: Lang) => Promise<() => void>;

/**
 * A 3D scene that loads after the page is readable, then fades in. `load` must be a constant
 * function. `wait` holds it back in milliseconds, so scenes further down don't compete with
 * the first one. If the browser has no WebGL, `onFail` lets the section show its plain version.
 */
export default function Scene3D({ load, progress, onFail, wait = 0 }: { load: () => Promise<Mount>; progress: MotionValue<number>; onFail?: () => void; wait?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const lang = useContext(LangContext);
  const fail = useRef(onFail);

  useEffect(() => {
    fail.current = onFail;
  }, [onFail]);

  useEffect(() => {
    const box = canvas.current;
    if (!box) return;
    let stop: (() => void) | undefined;
    let gone = false;
    // A fresh canvas each time: a released one can't be drawn on again.
    const el = box.cloneNode() as HTMLCanvasElement;
    box.parentElement?.appendChild(el);
    new Promise((go) => setTimeout(go, wait))
      .then(() => (gone ? Promise.reject(new Error("left")) : load()))
      .then((mount) => (gone ? undefined : mount(el, progress, lang)))
      .then((end) => {
        if (gone) end?.();
        else {
          stop = end;
          setReady(true);
        }
      })
      .catch((error) => {
        if (gone) return;
        console.warn("3D scene unavailable:", error);
        fail.current?.();
      });
    return () => {
      gone = true;
      stop?.();
      el.remove();
    };
  }, [load, progress, lang, wait]);

  return (
    <div className={`absolute inset-0 transition-opacity duration-1000 ease-out ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
      <canvas ref={canvas} className="absolute inset-0 block size-full font-body first:[&:not(:last-child)]:hidden" />
    </div>
  );
}
