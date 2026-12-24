"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValue } from "framer-motion";
import { Check } from "lucide-react";
import Section from "@/components/ui/Section";
import { form } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import LeadForm from "./LeadForm";
import Scene3D from "./Scene3D";
import { T } from "./lang";
import { clamp01, fitGap, useCanvas, type Draw } from "./motion";

/** Balls to pile up for each answer to "how many calls a day". */
const DAILY: Record<string, number> = { "0–20": 20, "20–50": 50, "50–200": 200, "200–1,000": 1000, "1,000+": 1600 };

const loadPile = () => import("./three/callPile").then((m) => m.mountPile);

/** The plain version of the pile, for browsers without 3D. */
function FlatCalls({ count }: { count: number }) {
  const shown = useRef(0);
  const draw: Draw = (ctx, w, h, seconds) => {
    shown.current = seconds ? shown.current + (count - shown.current) * 0.06 : count;
    const gap = fitGap(Math.max(shown.current, 12), w, h);
    const columns = Math.max(1, Math.floor(w / gap));
    ctx.fillStyle = "#4db8bf";
    for (let i = 0; i < Math.ceil(shown.current); i++) {
      ctx.beginPath();
      ctx.arc((i % columns) * gap + gap / 2, Math.floor(i / columns) * gap + gap / 2, gap * 0.3 * clamp01(shown.current - i), 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const canvas = useCanvas(draw);
  return <canvas ref={canvas} className="absolute inset-0 size-full pb-4" aria-hidden="true" />;
}

/** The visitor's own day of calls, piled on top of the form. It changes as soon as they tap a number. */
function DailyCalls({ count }: { count: number }) {
  const [flat, setFlat] = useState(false);
  const amount = useMotionValue(count);
  useEffect(() => amount.set(count), [amount, count]);
  return (
    <div className="pointer-events-none relative h-32 sm:h-40">
      {flat ? (
        <FlatCalls count={count} />
      ) : (
        // Taller than its place, so the balls have room to fall.
        <div className="absolute inset-x-0 bottom-0 -top-16">
          <Scene3D load={loadPile} progress={amount} onFail={() => setFlat(true)} />
        </div>
      )}
    </div>
  );
}

function Promises() {
  return (
    <div className="max-w-md">
      <ul className="space-y-3 text-xl leading-relaxed">
        {form.points.map((point) => (
          <li key={point.en} className="flex gap-3">
            <Check className="mt-1.5 size-5 shrink-0 text-coral" strokeWidth={3} aria-hidden="true" />
            <T v={point} />
          </li>
        ))}
      </ul>
      <p className="mt-10 text-pretty text-2xl font-semibold leading-snug text-coral">
        <T v={form.offer} />
      </p>
    </div>
  );
}

/** On a phone: the question, the form, then the rest. On a wide screen the form stands beside it all. */
export default function LeadSection() {
  const [volume, setVolume] = useState("");
  return (
    <Section id="demo" tone="ink" density="feature" className="overflow-hidden !scroll-mt-0 !pt-16" innerClassName="grid gap-x-16 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <Heading className="relative z-10 lg:pt-24">
        <T v={form.title} />
      </Heading>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <DailyCalls count={DAILY[volume] ?? 50} />
        <LeadForm volume={volume} onVolume={setVolume} />
        <p className="mt-5 text-balance text-center text-base leading-relaxed text-white/75">
          <T v={form.proof} />
        </p>
      </div>
      <div className="mt-12 lg:mt-8">
        <Promises />
      </div>
    </Section>
  );
}
