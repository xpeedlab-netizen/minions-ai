"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { track } from "@/lib/analytics";
import { form } from "@/lib/data/bangla-copy";
import { CAL_LINK } from "@/lib/data/booking";
import { T, useText } from "./lang";

const CAL_ORIGIN = new URL(CAL_LINK).origin;

export type Lead = { name: string; company: string; phone: string };

/** Cal.com has no phone box, so company and phone go in the notes: that ties a booking to its lead. */
export function bookingUrl({ name, company, phone }: Lead) {
  const params = new URLSearchParams({ embed: "true", theme: "light", name, notes: `${company}, ${phone}` });
  return `${CAL_LINK}?${params}`;
}

/** Tall enough for the month before Cal.com says how much room it needs. */
const FIRST_HEIGHT = 660;

/** The calendar at its full height, so the times under the month are never hidden in a scrolling box. */
function Calendar({ src, title }: { src: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(FIRST_HEIGHT);
  useEffect(() => {
    let last = FIRST_HEIGHT;
    const onMessage = ({ source, origin, data }: MessageEvent) => {
      const el = frame.current;
      const next = Number(data?.data?.iframeHeight);
      if (!el || source !== el.contentWindow || origin !== CAL_ORIGIN) return;
      if (data?.type !== "__dimensionChanged" || !(next > 200)) return;
      // Going from the times to the shorter booking form would leave the visitor below it.
      const shrank = next < last - 100;
      last = next;
      setHeight(next);
      if (shrank && el.getBoundingClientRect().top < 0) requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return <iframe ref={frame} src={src} title={title} style={{ height }} className="relative w-full scroll-mt-20 border-0" />;
}

/** Optional step after the form has gone. Cal.com is only fetched once the visitor asks for it. */
export default function PickTime({ lead }: { lead: Lead }) {
  const [open, setOpen] = useState(false);
  const text = useText();

  if (!open) {
    const show = () => {
      setOpen(true);
      track("cta_click", { location: "bangla_pick_time" });
    };
    return (
      <Button size="lg" className="mt-7 w-full" onClick={show}>
        <T v={form.pickTime} />
      </Button>
    );
  }

  return (
    <div className="relative mt-7 overflow-hidden rounded-xl border border-border bg-white">
      <div className="absolute inset-x-0 top-0 flex h-[660px] items-center justify-center" aria-hidden="true">
        <span className="size-8 rounded-full border-3 border-teal/20 border-t-teal motion-safe:animate-spin" />
      </div>
      <Calendar src={bookingUrl(lead)} title={text(form.pickTime)} />
    </div>
  );
}
