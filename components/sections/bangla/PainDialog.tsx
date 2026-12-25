"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import Button from "@/components/ui/Button";
import { nav, pains, type Copy } from "@/lib/data/bangla-copy";
import { Fix } from "./PainCards";
import { T } from "./lang";

type Group = (typeof pains.groups)[number];

/** The finished 3D scenes, saved as pictures: building them live froze the panel for a second. */
export const picture = (group: string, row: number) => `/images/illustrations/bangla-pains/${group}-${row}.webp`;

export function Problem({ row, src, lazy = false }: { row: { pain: Copy; fix: Copy }; src: string; lazy?: boolean }) {
  return (
    <li className="row-span-3 grid grid-rows-subgrid gap-y-0 max-lg:py-7 max-lg:not-first:border-t max-lg:not-first:border-ink/15">
      <Image src={src} alt="" width={663} height={420} unoptimized loading={lazy ? "lazy" : "eager"} className="h-56 w-full object-contain sm:h-72 lg:h-60" />
      <p className="mt-3 text-pretty text-xl font-bold leading-relaxed">
        <T v={row.pain} />
      </p>
      <Fix v={row.fix} shown className="mt-3 text-lg" />
    </li>
  );
}

/** Every problem of one business, side by side, with the demo button under them. */
export default function PainDialog({ group, onClose }: { group: Group; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The browser's own close, so the keyboard goes back to the card it came from.
  const close = () => dialog.current?.close();

  useEffect(() => {
    const el = dialog.current;
    const page = document.documentElement;
    // Hold the page still, and keep the scrollbar's room so it doesn't shift sideways.
    const bar = window.innerWidth - page.clientWidth;
    page.style.overflow = "hidden";
    page.style.paddingRight = `${bar}px`;
    el?.showModal();
    return () => {
      page.style.overflow = page.style.paddingRight = "";
      el?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="pain-dialog-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="pain-dialog m-auto max-h-[92dvh] w-[min(80rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto overscroll-contain rounded-2xl bg-cream text-ink backdrop:bg-ink/70"
    >
      <div className="px-5 pb-8 sm:px-10 sm:pb-10">
        <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between gap-4 bg-cream px-5 py-4 max-lg:border-b max-lg:border-ink/15 sm:-mx-10 sm:px-10 sm:py-6">
          <h2 id="pain-dialog-title" className="text-2xl font-bold leading-[1.35] sm:text-4xl sm:leading-[1.35]">
            <T v={group.name} />
          </h2>
          <button type="button" aria-label="Close" onClick={close} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-colors duration-300 hover:bg-teal">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <ul className="grid lg:grid-cols-3 lg:gap-x-8">
          {group.rows.map((row, i) => (
            <Problem key={row.pain.en} row={row} src={picture(group.id, i)} />
          ))}
        </ul>
        <div onClick={close} className="mt-8 flex justify-center">
          <Button href="#demo" size="lg" track={{ event: "cta_click", params: { location: "bangla_pains", segment: group.id } }}>
            <T v={nav.cta} />
          </Button>
        </div>
      </div>
    </dialog>
  );
}
