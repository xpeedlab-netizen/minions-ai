"use client";

import { useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { call, jobs } from "@/lib/data/bangla-copy";
import Beat from "./Beat";
import Scene3D from "./Scene3D";
import { ALL, FIRST, SPOTS, STEP, WORDS_BELOW } from "./jobsTiming";
import { T } from "./lang";
import { useGlide, useProgress, useReducedMotionSafe } from "./motion";

const loadJobs = () => import("./three/jobsStage").then((m) => m.mountJobs);

/** One sentence whose ending changes: "AI agent … takes orders". Each ending fades where it stands, so it never rides up over "AI agent". */
function OneByOne({ p }: { p: MotionValue<number> }) {
  const end = FIRST + STEP * jobs.length;
  return (
    <Beat p={p} from={0.01} to={end} className="absolute inset-x-4 top-20 text-center text-[1.9rem] font-bold leading-[1.25] tracking-[-0.02em] sm:text-5xl sm:leading-[1.25] lg:inset-x-auto lg:left-8 lg:top-[46%] lg:w-[25rem] lg:-translate-y-1/2 lg:text-left lg:text-[3.4rem] lg:leading-[1.2]">
      <p className="text-crew-rex-on-dark">
        <T v={call.agent} />
      </p>
      <div className="relative">
        {jobs.map((job, i) => (
          <Beat key={job.id} p={p} from={FIRST + STEP * i} to={FIRST + STEP * (i + 1)} leave={0} fade={0.02} className="absolute inset-x-0 top-0 text-balance">
            <T v={job} />
          </Beat>
        ))}
      </div>
    </Beat>
  );
}

/** The last picture: each job's words under its object. */
function AllTogether({ p }: { p: MotionValue<number> }) {
  const opacity = useTransform(p, [ALL[1] - 0.03, ALL[1] + 0.02], [0, 1]);
  return (
    <motion.div style={{ opacity }} className="absolute inset-0">
      {jobs.map((job, i) => (
        <p
          key={job.id}
          style={{ left: `${SPOTS[i][0] * 100}%`, top: `${(SPOTS[i][1] + WORDS_BELOW) * 100}%` }}
          className="absolute w-[33%] -translate-x-1/2 text-balance text-center text-[1.05rem] font-semibold leading-snug sm:text-2xl lg:w-[30%] lg:text-[1.75rem]"
        >
          <T v={job} />
        </p>
      ))}
    </motion.div>
  );
}

function JobList({ className }: { className: string }) {
  return (
    <ul className={className}>
      {jobs.map((job) => (
        <li key={job.id}>
          <T v={job} />
        </li>
      ))}
    </ul>
  );
}

/** What the agent does: one job at a time comes out of the phone, then all six at once. */
export default function JobsScene() {
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const [failed, setFailed] = useState(false);
  const p = useGlide(useProgress(section, ["start start", "end end"]));

  if (failed)
    return (
      <section className="bg-ink px-4 py-24 text-center text-white">
        <h2 className="text-4xl font-bold text-crew-rex-on-dark sm:text-5xl">
          <T v={call.agent} />
        </h2>
        <JobList className="mx-auto mt-10 grid max-w-5xl gap-8 text-2xl font-semibold sm:grid-cols-2 lg:grid-cols-3" />
      </section>
    );
  return (
    <section ref={section} className={`relative bg-ink text-white ${reduce ? "" : "h-[500svh]"}`}>
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
        <h2 className="sr-only">
          <T v={call.agent} />
        </h2>
        <JobList className="sr-only" />
        <Scene3D load={loadJobs} progress={p} onFail={() => setFailed(true)} wait={1200} />
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-7xl" aria-hidden="true">
          {!reduce && <OneByOne p={p} />}
        </div>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <AllTogether p={p} />
        </div>
      </div>
    </section>
  );
}
