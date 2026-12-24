"use client";

import { useRef } from "react";
import { setup } from "@/lib/data/bangla-copy";
import Heading from "./Heading";
import Scene3D from "./Scene3D";
import { T } from "./lang";
import { useGlide, useProgress } from "./motion";
import { toBanglaDigits } from "./submitLead";

const loadSetup = () => import("./three/setupStage").then((m) => m.mountSetup);

export default function SetupSteps() {
  const stage = useRef<HTMLDivElement>(null);
  const p = useGlide(useProgress(stage, ["start 0.8", "end 0.45"]));
  return (
    <section className="overflow-hidden bg-cream-dark py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Heading className="max-w-4xl">
          <T v={setup.title} />
        </Heading>
        <div ref={stage} className="relative -mx-4 mt-8 aspect-[2/1] sm:mx-0 md:aspect-[3.1/1]">
          <Scene3D load={loadSetup} progress={p} wait={2500} />
        </div>
        <ol className="mt-8 grid gap-10 md:grid-cols-3 md:gap-0">
          {setup.steps.map((step, i) => (
            <li key={step.name.en} className="md:px-6">
              <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-teal text-xl font-bold text-white" aria-hidden="true">
                <T v={{ en: String(i + 1), bn: toBanglaDigits(String(i + 1)) }} />
              </span>
              <h3 className="text-2xl font-bold leading-snug lg:text-3xl lg:leading-snug">
                <T v={step.name} />
              </h3>
              <p className="mt-3 text-pretty text-lg leading-relaxed text-ink/80">
                <T v={step.body} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
