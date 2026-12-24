"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { Check, MapPin, Ruler, Shirt, type LucideIcon } from "lucide-react";
import { call, type Copy } from "@/lib/data/bangla-copy";
import { saidAt } from "./callTiming";
import { T } from "./lang";

const SAID = {
  item: { en: "Black panjabi", bn: "কালো পাঞ্জাবি" },
  before: { en: "40", bn: "৪০" },
  after: { en: "42", bn: "৪২" },
  place: { en: "Mirpur 10", bn: "মিরপুর ১০" },
} satisfies Record<string, Copy>;

function Value({ p, at, until, children }: { p: MotionValue<number>; at: number; until?: number; children: Copy }) {
  const out = until ?? 2;
  const opacity = useTransform(p, [at, at + 0.03, out, out + 0.03], [0, 1, 1, 0]);
  const y = useTransform(p, [at, at + 0.05, out, out + 0.05], [18, 0, 0, -18]);
  return (
    <motion.span style={{ opacity, y }} className="absolute inset-y-0 right-0 flex items-center">
      <T v={children} />
    </motion.span>
  );
}

function Row({ icon: Icon, label, children }: { icon: LucideIcon; label: Copy; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-t border-ink/10 py-2.5 sm:py-4">
      <Icon className="size-5 shrink-0 text-teal sm:size-6" aria-hidden="true" />
      <dt className="text-base text-ink/75 sm:text-lg">
        <T v={label} />
      </dt>
      <dd className="relative ml-auto h-8 flex-1 whitespace-nowrap text-[1.35rem] font-bold sm:h-10 sm:text-[1.65rem]">{children}</dd>
    </div>
  );
}

/** Fills in from the customer's own words, and changes 40 to 42 when they change their mind. */
export default function OrderSlip({ p, withButton = false }: { p: MotionValue<number>; withButton?: boolean }) {
  const changed = saidAt(3, 5);
  const stamp = useTransform(p, [0.94, 1], [0, 1]);
  return (
    <div className="relative rounded-2xl bg-cream px-5 pb-1 pt-3 text-left text-ink shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)] sm:px-7 sm:pb-3 sm:pt-5">
      <div className={`flex items-center pb-3 text-xl font-semibold sm:pb-5 sm:text-2xl ${withButton ? "gap-3 max-lg:min-h-[3.75rem] max-[359px]:gap-1.5 lg:justify-between" : "justify-between"}`}>
        <p className="leading-tight">
          <T v={call.order} />
        </p>
        <motion.span style={{ opacity: stamp, scale: stamp }} className="flex size-9 shrink-0 items-center max-[359px]:size-7 justify-center rounded-full bg-teal text-white">
          <Check className="size-5" strokeWidth={3} aria-hidden="true" />
        </motion.span>
      </div>
      <dl>
        <Row icon={Shirt} label={call.item}>
          <Value p={p} at={saidAt(1, 5)}>{SAID.item}</Value>
        </Row>
        <Row icon={Ruler} label={call.size}>
          <Value p={p} at={saidAt(3, 1)} until={changed}>{SAID.before}</Value>
          <Value p={p} at={changed + 0.02}>{SAID.after}</Value>
        </Row>
        <Row icon={MapPin} label={call.delivery}>
          <Value p={p} at={saidAt(5, 2)}>{SAID.place}</Value>
        </Row>
      </dl>
    </div>
  );
}
