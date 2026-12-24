"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { track } from "@/lib/analytics";
import { pains, type Copy } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import Scene3D from "./Scene3D";
import { T, useText } from "./lang";
import { jumpTo } from "./SmoothScroll";
import { useGlide, useIsDesktop, useProgress, useReducedMotionSafe } from "./motion";

type Row = { pain: Copy; fix: Copy };

/** When a story's words come in and leave. Beside the sets they must clear the way for the
 *  glide; on a phone they sit below it, so they can stay until the next words arrive. */
const TIMES = { wide: [0.03, 0.1, 0.82, 0.89], phone: [0, 0.06, 0.9, 0.97] };

/** The problem, then the answer. */
function PainText({ row, index, count, p, wide }: { row: Row; index: number; count: number; p: MotionValue<number>; wide: boolean }) {
  const [enter, here, leave, gone] = TIMES[wide ? "wide" : "phone"];
  const at = useTransform(p, (v) => v * count - index);
  const first = index === 0;
  const last = index === count - 1;
  const opacity = useTransform(at, [enter, here, leave, gone], [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(at, [enter, here + 0.03, leave - 0.02, gone], [first ? 0 : 50, 0, 0, last ? 0 : -50]);
  const visibility = useTransform(at, (v) => ((v < enter && !first) || (v > gone && !last) ? "hidden" : "visible"));
  const painColour = useTransform(at, [0.44, 0.54], ["rgba(18,36,42,1)", "rgba(18,36,42,0.72)"]);
  const fixOpacity = useTransform(at, [0.44, 0.54], [0, 1]);
  const fixY = useTransform(at, [0.44, 0.58], [34, 0]);
  return (
    <motion.li style={{ opacity, y, visibility }} className="absolute inset-x-0 bottom-0 max-lg:top-[60%] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2">
      <motion.h3 style={{ color: painColour }} className="text-pretty text-2xl font-bold leading-[1.35] tracking-[-0.01em] sm:text-3xl sm:leading-[1.3] xl:text-[2.35rem] xl:leading-[1.3]">
        <T v={row.pain} />
      </motion.h3>
      <motion.p style={{ opacity: fixOpacity, y: fixY }} className="mt-4 text-pretty text-xl font-semibold leading-relaxed text-teal sm:text-2xl sm:leading-relaxed lg:mt-7">
        <T v={row.fix} />
      </motion.p>
    </motion.li>
  );
}

function Place({ index, count, p }: { index: number; count: number; p: MotionValue<number> }) {
  const scaleX = useTransform(p, [index / count, (index + 1) / count], [0, 1]);
  return (
    <span className="h-1 w-10 overflow-hidden rounded-full bg-ink/15">
      <motion.span style={{ scaleX }} className="block size-full origin-left rounded-full bg-coral" />
    </span>
  );
}

function PinnedPains({ id, rows, onFail, wait }: { id: string; rows: Row[]; onFail: () => void; wait: number }) {
  const box = useRef<HTMLDivElement>(null);
  const wide = useIsDesktop();
  const p = useGlide(useProgress(box, ["start start", "end end"]));
  const load = useCallback(
    () => import("./three/painStage").then((m) => (canvas: HTMLCanvasElement, progress: MotionValue<number>) => m.mountPains(canvas, progress, id)),
    [id],
  );
  return (
    <div ref={box} className="relative -mt-32 h-[420svh] md:-mt-20">
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
        <Scene3D load={load} progress={p} onFail={onFail} wait={wait} />
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ul className="relative h-full lg:w-[42%]">
            {rows.map((row, i) => (
              <PainText key={`${row.pain.en}${wide}`} row={row} index={i} count={rows.length} p={p} wide={wide} />
            ))}
          </ul>
          <div className="absolute bottom-6 flex gap-2 lg:bottom-10" aria-hidden="true">
            {rows.map((row, i) => (
              <Place key={row.pain.en} index={i} count={rows.length} p={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Reduced motion, or no WebGL. */
function StillPains({ rows }: { rows: Row[] }) {
  return (
    <ul className="mx-auto mt-6 max-w-5xl divide-y divide-ink/15 px-4 sm:px-6 lg:px-8">
      {rows.map((row) => (
        <li key={row.pain.en} className="grid gap-4 py-10 md:grid-cols-2 md:gap-12">
          <h3 className="text-2xl font-bold leading-snug sm:text-3xl sm:leading-snug">
            <T v={row.pain} />
          </h3>
          <p className="text-xl font-semibold leading-relaxed text-teal sm:text-2xl sm:leading-relaxed">
            <T v={row.fix} />
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function PainPicker() {
  const [active, setActive] = useState(pains.groups[0].id);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(false);
  const start = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const text = useText();
  const group = pains.groups.find((g) => g.id === active) ?? pains.groups[0];

  const choose = (id: string) => {
    setActive(id);
    setPicked(true);
    track("segment_select", { segment: id, location: "bangla_pains" });
    // Picked halfway down: go back to that business's first problem.
    const top = start.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) jumpTo(window.scrollY + top);
  };

  return (
    <section className="bg-cream pt-24 text-ink sm:pt-32">
      <Heading className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <T v={pains.title} />
      </Heading>
      <div ref={start} className="mt-4">
        {/* Its own height, taken back by what follows, so it lets go before the next section. */}
        <div className="sticky top-16 z-20 h-32 md:h-20">
          <div role="group" aria-label={text(pains.pick)} className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-4 sm:px-6 md:flex lg:px-8">
            {pains.groups.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={g.id === active}
                onClick={() => choose(g.id)}
                className={`min-h-11 rounded-full px-2 text-[15px] font-semibold leading-tight md:min-h-12 md:px-5 md:text-base transition-colors duration-300 ${
                  g.id === active ? "bg-ink text-white" : "bg-cream-dark text-ink hover:bg-ink/15"
                }`}
              >
                <T v={g.name} />
              </button>
            ))}
          </div>
        </div>
        {reduce || failed ? <div><StillPains rows={group.rows} /></div> : <PinnedPains key={group.id} id={group.id} rows={group.rows} onFail={() => setFailed(true)} wait={picked ? 0 : 1500} />}
      </div>
    </section>
  );
}
