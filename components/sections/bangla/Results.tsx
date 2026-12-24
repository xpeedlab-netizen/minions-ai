"use client";

import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import Section from "@/components/ui/Section";
import { results } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import { T } from "./lang";
import { clamp01, fitGap, useCanvas, useGlide, useProgress, useReducedMotionSafe, type Draw } from "./motion";

const CALLS = 2100;
const LEADS = 800;
/** 1,000 tons at about 14 tons a truck. */
const TRUCKS = 72;
const TEAL = "#0e5c63";
const CORAL = "#ff6b4a";

/** Which calls became leads: exactly 800, scattered the same way on every visit. */
const IS_LEAD = (() => {
  const order = Array.from({ length: CALLS }, (_, i) => i);
  let seed = 7;
  for (let i = CALLS - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const leads = new Set(order.slice(0, LEADS));
  return Array.from({ length: CALLS }, (_, i) => leads.has(i));
})();

type DrawingProps = { p: MotionValue<number> };

/** Reduced motion paints a canvas only once, so it has to be the finished picture. */
function useShown(p: MotionValue<number>) {
  const reduce = useReducedMotionSafe();
  return () => (reduce ? 1 : p.get());
}

type Paint = (ctx: CanvasRenderingContext2D) => void;

/** A picture painted once at double size, so scrolling only has to copy it. */
function paintOnce(w: number, h: number, paint: Paint) {
  const picture = document.createElement("canvas");
  picture.width = Math.ceil(w * 2);
  picture.height = Math.ceil(h * 2);
  const ctx = picture.getContext("2d");
  if (ctx) {
    ctx.scale(2, 2);
    paint(ctx);
  }
  return picture;
}

/** All the calls, and the leads alone, each as one picture. */
function dotPictures(w: number, h: number) {
  const gap = fitGap(CALLS, w, h);
  const columns = Math.floor(w / gap);
  const dots = (leads: boolean, colour: string, size: number) =>
    paintOnce(w, h, (ctx) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      for (let i = 0; i < CALLS; i++) {
        if (leads && !IS_LEAD[i]) continue;
        const x = (i % columns) * gap + gap / 2;
        const y = Math.floor(i / columns) * gap + gap / 2;
        ctx.moveTo(x + gap * size, y);
        ctx.arc(x, y, gap * size, 0, Math.PI * 2);
      }
      ctx.fill();
    });
  return { w, h, gap, columns, calls: dots(false, "rgba(14,92,99,0.6)", 0.32), leads: dots(true, CORAL, 0.42) };
}

/** Every call as a dot. The leads among them light up, row by row, as you scroll. */
function CallDots({ p }: DrawingProps) {
  const shown = useShown(p);
  const pictures = useRef<ReturnType<typeof dotPictures> | null>(null);
  const lit = () => Math.round(clamp01(shown() * 1.15) * CALLS);
  const draw: Draw = (ctx, w, h) => {
    if (!w || !h) return;
    if (pictures.current?.w !== w || pictures.current.h !== h) pictures.current = dotPictures(w, h);
    const { calls, leads, gap, columns } = pictures.current;
    const row = Math.floor(lit() / columns);
    ctx.drawImage(calls, 0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, row * gap);
    ctx.rect(0, row * gap, (lit() % columns) * gap, gap);
    ctx.clip();
    ctx.drawImage(leads, 0, 0, w, h);
    ctx.restore();
  };
  const canvas = useCanvas(draw, lit);
  return <canvas ref={canvas} className="h-60 w-full sm:h-72" aria-hidden="true" />;
}

function drawTruck(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = TEAL;
  ctx.fillRect(x, y, s * 0.56, s * 0.34);
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.roundRect(x + s * 0.59, y + s * 0.09, s * 0.21, s * 0.25, [0, s * 0.08, 0, 0]);
  ctx.fill();
  ctx.fillStyle = "#12242a";
  for (const wheel of [0.14, 0.42, 0.69]) {
    ctx.beginPath();
    ctx.arc(x + s * wheel, y + s * 0.37, s * 0.065, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The tonnage as loaded trucks, rolling in row by row. */
function Trucks({ p }: DrawingProps) {
  const shown = useShown(p);
  const truck = useRef<{ cell: number; picture: HTMLCanvasElement } | null>(null);
  const draw: Draw = (ctx, w, h) => {
    const columns = w < 480 ? 9 : 12;
    const rows = TRUCKS / columns;
    const cell = Math.min(w / columns, h / rows / 0.6);
    if (!cell) return;
    if (truck.current?.cell !== cell) truck.current = { cell, picture: paintOnce(cell, cell * 0.5, (once) => drawTruck(once, 0, 0, cell)) };
    for (let i = 0; i < TRUCKS; i++) {
      const row = Math.floor(i / columns);
      const column = i % columns;
      const t = clamp01(shown() * 2.4 - row * 0.13 - (columns - column) * 0.03);
      if (t === 0) continue;
      ctx.globalAlpha = clamp01(t * 2);
      ctx.drawImage(truck.current.picture, column * cell - (1 - t) ** 3 * w * 0.5, row * cell * 0.6 + cell * 0.06, cell, cell * 0.5);
    }
    ctx.globalAlpha = 1;
  };
  const canvas = useCanvas(draw, shown);
  return <canvas ref={canvas} className="h-52 w-full sm:h-72" aria-hidden="true" />;
}

/** A clock with the first two hours solid and the next two, the "up to", lighter. */
function Clock({ p }: DrawingProps) {
  const sure = useTransform(p, [0.1, 0.5], [0, 2 / 12]);
  const upTo = useTransform(p, [0.3, 0.8], [0, 4 / 12]);
  const hand = useTransform(p, [0.3, 0.8], [0, 120]);
  const arc = { cx: 100, cy: 100, r: 41, fill: "none", stroke: CORAL, strokeWidth: 82, transform: "rotate(-90 100 100)" };
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-60 sm:h-72" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="#fff" stroke={TEAL} strokeWidth="6" />
      <motion.circle {...arc} strokeOpacity={0.35} style={{ pathLength: upTo }} />
      <motion.circle {...arc} style={{ pathLength: sure }} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="100" y1="12" x2="100" y2={i % 3 ? 18 : 24} stroke="#12242a" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
      ))}
      <line x1="100" y1="100" x2="100" y2="34" stroke="#12242a" strokeWidth="5" strokeLinecap="round" />
      <motion.g style={{ rotate: hand, transformBox: "view-box", transformOrigin: "100px 100px" }}>
        <line x1="100" y1="100" x2="100" y2="50" stroke="#12242a" strokeWidth="7" strokeLinecap="round" />
      </motion.g>
      <circle cx="100" cy="100" r="7" fill="#12242a" />
    </svg>
  );
}

const DRAWINGS = { leads: CallDots, tons: Trucks, hours: Clock };

function Result({ row }: { row: (typeof results.rows)[number] }) {
  const box = useRef<HTMLLIElement>(null);
  const p = useGlide(useProgress(box, ["start 0.85", "end 0.8"]));
  const Drawing = DRAWINGS[row.kind];
  return (
    <li ref={box} className="grid items-center gap-8 border-t border-ink/15 py-12 sm:py-16 md:grid-cols-[1fr_1.25fr] md:gap-14">
      <div>
        <p className="whitespace-nowrap text-6xl font-bold leading-[1.1] tracking-[-0.03em] sm:text-7xl lg:text-8xl">
          <T v={row.number} />
        </p>
        <p className="mt-2 text-balance text-2xl font-semibold leading-snug sm:text-3xl">
          <T v={row.label} />
        </p>
        <p className="mt-3 max-w-md text-pretty text-lg leading-relaxed text-ink/75">
          <T v={row.note} />
        </p>
      </div>
      <Drawing p={p} />
    </li>
  );
}

/** What the count in the hero led to, for the one client who agreed to be named. */
export default function Results() {
  return (
    <Section tone="cream" density="feature" width="full">
      <Heading className="max-w-4xl">
        <T v={results.title} />
      </Heading>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/75 sm:text-xl">
        <T v={results.lead} />
      </p>
      <ul className="mt-10 sm:mt-14">
        {results.rows.map((row) => (
          <Result key={row.kind} row={row} />
        ))}
      </ul>
    </Section>
  );
}
