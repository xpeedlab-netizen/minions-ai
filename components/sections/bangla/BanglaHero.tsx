"use client";

import { useRef, useState, type RefObject } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import Button from "@/components/ui/Button";
import { SITE_WHATSAPP_URL } from "@/lib/data/placeholders";
import { hero, nav, proof, sampleCall, type Copy } from "@/lib/data/bangla-copy";
import Beat from "./Beat";
import CallPhone from "./CallPhone";
import ListenButton from "./ListenButton";
import OrderSlip from "./OrderSlip";
import Scene3D from "./Scene3D";
import { spans } from "./callTiming";
import TalkPanel from "./TalkPanel";
import { T } from "./lang";
import { REST } from "./restStop";
import { PRIYA_TALK } from "./talkSound";
import { useTalk } from "./useTalk";
import { paced, useGlide, useProgress, useReducedMotionSafe, useSlice } from "./motion";

const loadHero = () => import("./three/heroScene").then((m) => m.mountHero);

function Headline() {
  return (
    <>
      <h1 className="mx-auto max-w-6xl text-balance text-[clamp(1.85rem,calc((100vw-2rem)/9.7),2.6rem)] font-bold leading-[1.2] tracking-[-0.015em] sm:text-5xl sm:leading-[1.2] lg:text-[4.1rem] lg:leading-[1.2]">
        <span className="block">
          <T v={hero.title} />
        </span>{" "}
        <span className="mt-4 block text-crew-rex-on-dark lg:mt-3">
          <T v={hero.followUp} />
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-pretty lg:mt-8 text-lg leading-relaxed text-white/80 sm:text-xl">
        <T v={hero.lead} />
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-1">
        <Button href="#demo" size="lg" track={{ event: "cta_click", params: { location: "bangla_hero" } }}>
          <T v={nav.cta} />
        </Button>
        {/* On a phone the header already has the WhatsApp icon. */}
        <a
          href={SITE_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden min-h-[44px] items-center text-lg font-semibold text-white underline-offset-8 hover:underline md:flex"
        >
          <T v={nav.whatsapp} />
        </a>
      </div>
    </>
  );
}

/** The part of the scroll in which the call is spoken. */
const TALK = [0.26, 0.64] as const;
const during = (line: number) => TALK[0] + (TALK[1] - TALK[0]) * spans[line].from;

/** Each big line stands beside the words that prove it: the size changes in line 4, the read-back is line 7. */
const SAID: [Copy, number, number][] = [
  [hero.answers, 0.25, during(3) - 0.01],
  [hero.understands, during(3) - 0.01, during(6) - 0.01],
  [hero.writes, during(6) - 0.01, 0.68],
];

function Transcript() {
  return (
    <ol className="sr-only">
      {sampleCall.map((line) => (
        <li key={line.en}>
          <T v={line} />
        </li>
      ))}
    </ol>
  );
}

/** No scroll to rest in: a fixed place inside the range where Priya stays on the line. */
function StillTalk() {
  const talk = useTalk(useMotionValue(0.44));
  return <TalkPanel {...talk} still />;
}

/** Reduced motion, or no WebGL: the same story as still pictures. */
function StillHero({ p }: { p: MotionValue<number> }) {
  return (
    <section className="bg-ink px-4 pb-20 pt-16 text-center text-white">
      <Headline />
      <div className="mx-auto mt-14 grid max-w-4xl items-center gap-8 md:grid-cols-2">
        <div className="mx-auto h-[620px] w-full max-w-[20.5rem]">
          <CallPhone p={p} />
        </div>
        <div>
          <OrderSlip p={p} />
          {PRIYA_TALK ? (
            <div className="mt-6">
              <StillTalk />
            </div>
          ) : (
            <ListenButton className="mt-6 justify-center" />
          )}
        </div>
      </div>
      <p className="mt-20 text-8xl font-bold">
        <T v={proof.number} />
      </p>
      <Count />
    </section>
  );
}

function Count() {
  return (
    <>
      <p className="text-balance text-2xl font-semibold sm:text-4xl">
        <T v={proof.label} />
      </p>
      <p className="mx-auto mt-4 max-w-2xl text-balance text-lg leading-relaxed text-white/80 sm:text-xl">
        <T v={proof.story} />
      </p>
    </>
  );
}

/**
 * With Priya on the phone nothing has to be read along, so that part of the scroll is shorter.
 * The story slows to a standstill exactly where the scroll rests, and picks up again after it.
 */
const toRest = paced([[0, 0, 1], [0.24, 0.25, 1.05], [0.44, 0.45, 0], [0.62, 0.64, 1.05], [1, 1, 0.9]]);
const pace = (p: number) => (PRIYA_TALK ? toRest(p) : p);

/** The ball on the phone is Priya: talk to her, or hear the sample call and watch its order fill in. */
function TalkBeats({ p }: { p: MotionValue<number> }) {
  const talk = useTalk(p);
  return (
    <>
      <Beat p={p} from={0.24} to={0.66} className="absolute inset-x-4 top-20 text-center lg:inset-x-auto lg:left-8 lg:top-1/2 lg:w-[23rem] lg:-translate-y-1/2 lg:text-left">
        <TalkPanel {...talk} />
      </Beat>
      <Beat p={p} from={0.24} to={0.66} className="absolute right-8 top-[calc(50%-9rem)] hidden w-[21rem] lg:block">
        <div className={`transition-opacity duration-500 ${talk.state === "sample" ? "opacity-100" : "opacity-0"}`} aria-hidden={talk.state !== "sample"}>
          <OrderSlip p={talk.said} />
        </div>
      </Beat>
    </>
  );
}

function SampleBeats({ p, section }: { p: MotionValue<number>; section: RefObject<HTMLElement | null> }) {
  const talk = useSlice(p, TALK[0], TALK[1]);
  return (
    <>
      {SAID.map(([line, from, to]) => (
        <Beat key={line.en} p={p} from={from} to={to} className="absolute inset-x-4 top-20 text-center lg:inset-x-auto lg:left-8 lg:top-1/2 lg:w-[23rem] lg:-translate-y-1/2 lg:text-left">
          <p className="text-balance text-[1.7rem] font-bold leading-[1.2] tracking-[-0.02em] sm:text-4xl lg:text-[3.4rem]">
            <T v={line} />
          </p>
        </Beat>
      ))}
      <Beat p={p} from={0.22} to={0.68} className="absolute inset-x-4 bottom-4 lg:inset-x-auto lg:bottom-auto lg:right-8 lg:top-[calc(50%-11rem)] lg:w-[21rem]">
        {/* On a phone the button sits in the card's own top row, clear of the conversation. */}
        <ListenButton section={section} talk={TALK} inCard className="absolute right-4 top-3 z-10 lg:static lg:mb-4" />
        <OrderSlip p={talk} withButton />
      </Beat>
    </>
  );
}

function MovingHero({ onFail }: { onFail: () => void }) {
  const section = useRef<HTMLElement>(null);
  const p = useTransform(useGlide(useProgress(section, ["start start", "end end"]), 16), pace);
  const copyOpacity = useTransform(p, [0.015, 0.075], [1, 0]);
  const copyY = useTransform(p, [0, 0.09], [0, -120]);
  const copyScale = useTransform(p, [0, 0.09], [1, 0.94]);
  const copyVisibility = useTransform(p, (v) => (v > 0.08 ? "hidden" : "visible"));

  return (
    <section ref={section} className={`relative ${PRIYA_TALK ? "h-[360svh]" : "h-[500svh]"} bg-ink text-white`}>
      {/* 44% of the 260svh this section scrolls: Priya is up, the phone faces you, the button is clear. */}
      {PRIYA_TALK && <div {...{ [REST]: "" }} aria-hidden className="pointer-events-none absolute inset-x-0 top-[114.4svh] h-px snap-start snap-always" />}
      <div className="sticky top-0 -mt-16 h-svh min-h-[560px] overflow-hidden">
        <Scene3D load={loadHero} progress={p} onFail={onFail} />
        <motion.div
          style={{ opacity: copyOpacity, y: copyY, scale: copyScale, visibility: copyVisibility }}
          className="absolute inset-x-0 top-[14svh] px-4 text-center"
        >
          <Headline />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {PRIYA_TALK ? <TalkBeats p={p} /> : <SampleBeats p={p} section={section} />}
          <Beat p={p} from={0.83} to={1} stay className="absolute inset-x-4 bottom-24 text-center lg:bottom-[11svh]">
            <p className="sr-only">
              <T v={proof.number} />
            </p>
            <Count />
          </Beat>
        </div>
        {!PRIYA_TALK && <Transcript />}
      </div>
    </section>
  );
}

/** One long shot: ringing calls gather into one voice, the call is taken, and the count appears. */
export default function BanglaHero() {
  const reduce = useReducedMotionSafe();
  const [failed, setFailed] = useState(false);
  const section = useRef<HTMLDivElement>(null);
  const still = useProgress(section, ["start end", "start 0.99"]);
  return <div ref={section}>{reduce || failed ? <StillHero p={still} /> : <MovingHero onFail={() => setFailed(true)} />}</div>;
}
