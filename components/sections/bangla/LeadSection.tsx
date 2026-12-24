"use client";

import { useRef, useState } from "react";
import Section from "@/components/ui/Section";
import { form } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import LeadForm from "./LeadForm";
import { T } from "./lang";
import { clamp01, fitGap, useCanvas, type Draw } from "./motion";

/** Dots to draw for each answer to "how many calls a day". */
const DAILY: Record<string, number> = { "0–20": 20, "20–50": 50, "50–200": 200, "200–1,000": 1000, "1,000+": 1600 };

/** The visitor's own day of calls. It grows as soon as they pick a number. */
function DailyCalls({ count }: { count: number }) {
  const shown = useRef(0);
  const draw: Draw = (ctx, w, h, seconds) => {
    shown.current = seconds ? shown.current + (count - shown.current) * 0.06 : count;
    const total = Math.max(shown.current, 12);
    const gap = fitGap(total, w, h);
    const columns = Math.max(1, Math.floor(w / gap));
    for (let i = 0; i < Math.ceil(shown.current); i++) {
      const pulse = Math.max(0, Math.sin(seconds * 1.6 - i * 0.35 - Math.floor(i / columns) * 0.5) - 0.82) * 5;
      ctx.fillStyle = pulse > 0.2 ? "#ff6b4a" : "#4db8bf";
      ctx.beginPath();
      ctx.arc((i % columns) * gap + gap / 2, Math.floor(i / columns) * gap + gap / 2, gap * 0.3 * clamp01(shown.current - i), 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const canvas = useCanvas(draw);
  return <canvas ref={canvas} className="mt-10 h-48 w-full lg:h-80" aria-hidden="true" />;
}

export default function LeadSection() {
  const [volume, setVolume] = useState("");
  return (
    <Section id="demo" tone="ink" density="feature" innerClassName="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <Heading>
          <T v={form.title} />
        </Heading>
        <p className="mt-5 max-w-md text-xl leading-relaxed">
          <T v={form.lead} />
        </p>
        <p className="mt-6 max-w-md text-balance text-2xl font-semibold leading-snug text-coral">
          <T v={form.offer} />
        </p>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-white/80">
          <T v={form.fit} />
        </p>
        <DailyCalls count={DAILY[volume] ?? 50} />
      </div>
      <LeadForm onVolume={setVolume} />
    </Section>
  );
}
