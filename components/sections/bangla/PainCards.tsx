"use client";

import { useEffect, useState } from "react";
import type { MotionValue } from "framer-motion";
import { Plus } from "lucide-react";
import { track } from "@/lib/analytics";
import { pains, type Copy } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import PainDialog, { picture } from "./PainDialog";
import { T, useText } from "./lang";
import { usePlay, useStories } from "./useStories";

type Group = (typeof pains.groups)[number];

const FIRST_ROWS = pains.groups.map((g) => ({ group: g.id, row: 0 }));

/** The agent's answer. Its room is kept from the start, so nothing jumps when it arrives. */
export function Fix({ v, shown, className = "" }: { v: Copy; shown: boolean; className?: string }) {
  return (
    <p className={`text-pretty font-semibold leading-relaxed text-teal transition duration-700 ease-out ${shown ? "" : "translate-y-3 opacity-0"} ${className}`}>
      <T v={v} />
    </p>
  );
}

function PainCard({ group, index, p, flat, space, onOpen }: { group: Group; index: number; p: MotionValue<number>; flat: boolean; space: (el: HTMLElement | null) => void; onOpen: () => void }) {
  // Beside each other, the second one starts a moment later so the eye can follow.
  const { card, answered } = usePlay(p, (index % 2) * 1.2);
  const text = useText();
  const [row] = group.rows;
  return (
    <li ref={card} className="group relative row-span-3 grid grid-rows-subgrid gap-y-0 overflow-hidden rounded-2xl bg-cream-dark">
      <div className="px-6 pt-6 sm:px-8 sm:pt-8">
        <div className="flex items-start justify-between gap-4">
          <h3 className="pt-1 text-2xl font-bold leading-[1.35] tracking-[-0.01em] sm:text-3xl sm:leading-[1.35]">
            <T v={group.name} />
          </h3>
          {/* Its hit area is the whole card. */}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={text(group.name)}
            onClick={onOpen}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-white outline-offset-4 transition-colors duration-300 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-3 focus-visible:outline-teal group-hover:bg-teal"
          >
            <Plus className="size-5 transition-transform duration-500 ease-out group-hover:rotate-90" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-3 text-pretty text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
          <T v={row.pain} />
        </p>
      </div>
      <div ref={space} className={flat ? "h-3" : "h-60 sm:h-80 lg:h-[21rem]"} />
      <Fix v={row.fix} shown={answered} className="px-6 pb-6 text-lg sm:px-8 sm:pb-8 sm:text-xl sm:leading-relaxed" />
    </li>
  );
}

/** One card per business, all in view. Each plays its most familiar problem; the rest open from the card. */
export default function PainCards() {
  const { layer, spaces, plays, state } = useStories(FIRST_ROWS, 1500);
  const [open, setOpen] = useState<Group | null>(null);

  // The cards are drawn, so the visitor is near: fetch the panels' pictures before anyone asks.
  useEffect(() => {
    if (state === "loading") return;
    pains.groups.forEach((g) => g.rows.forEach((_, row) => (new Image().src = picture(g.id, row))));
  }, [state]);

  const show = (group: Group) => {
    setOpen(group);
    track("segment_select", { segment: group.id, location: "bangla_pains" });
  };

  return (
    <section className="bg-cream py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading>
          <T v={pains.title} />
        </Heading>
        <div className="relative mt-10 lg:mt-14">
          <ul className="grid gap-x-4 lg:grid-cols-2 lg:gap-x-5 [&>li]:mb-4 lg:[&>li]:mb-5">
            {pains.groups.map((group, i) => (
              <PainCard
                key={group.id}
                group={group}
                index={i}
                p={plays[i]}
                flat={state === "failed"}
                space={(el) => {
                  spaces.current[i] = el;
                }}
                onOpen={() => show(group)}
              />
            ))}
          </ul>
          <div ref={layer} aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${state === "ready" ? "" : "opacity-0"}`} />
        </div>
      </div>
      {open && <PainDialog key={open.id} group={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
