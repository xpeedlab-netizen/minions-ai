import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import type { Lang } from "@/lib/data/bangla-copy";
import type { Pause } from "../loadQueue";
import { ALL, FIRST, SPOTS, STEP } from "../jobsTiming";
import { C, clamp, mix, run, smooth, studio, track } from "./kit";
import { THINGS, type Thing } from "./jobThings";
import { PHONE, makePhone } from "./phone";
import { agent } from "./props";
import { makeNameScreen } from "./screen";

/* It stands up, turns a little towards each job, and faces us for the last picture. */
const pose = {
  rx: track([[0, -0.6], [0.06, -0.04], [0.68, 0.03], [ALL[1], 0]]),
  ry: track([[0, -0.5], [0.07, 0.3], [0.26, 0.12], [0.45, 0.36], [0.65, 0.16], [ALL[1], 0]]),
};

/** The phone with our agent's voice standing on its screen. */
function agentPhone(font: string, lang: Lang) {
  const phone = makePhone(makeNameScreen(font, lang));
  const voice = agent(0.44);
  voice.group.scale.z = 0.45;
  voice.group.position.set(0, -0.05, PHONE.d / 2 + 0.05);
  phone.add(voice.group);
  return { phone, voice };
}

function lamps(scene: THREE.Scene) {
  const key = new THREE.DirectionalLight("#fff3e4", 2.4);
  key.position.set(-3, 5, 7);
  const rim = new THREE.DirectionalLight(C.tealLight, 1.6);
  rim.position.set(5, 2, -4);
  scene.add(key, rim);
}

/** One job at a time comes out of the phone and goes back in. Then all six stand around it. */
export async function mountJobs(canvas: HTMLCanvasElement, progress: MotionValue<number>, lang: Lang, pause: Pause) {
  const font = getComputedStyle(canvas).fontFamily;
  await Promise.all(["600", "700"].map((w) => document.fonts.load(`${w} 40px ${font}`, "এআই৳?"))).catch(() => undefined);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return run(canvas, 26, pause, async ({ renderer, scene, camera }) => {
    scene.environment = studio(renderer, "#4a6066", [
      { at: [-7, 3, 3], size: [2.6, 11], power: 12 },
      { at: [7, 1, 1], size: [2, 11], power: 9, colour: C.tealLight },
      { at: [0, 8, 2], size: [9, 2.5], power: 6 },
    ]);
    lamps(scene);
    await pause();
    const { phone, voice } = agentPhone(font, lang);
    const things: Thing[] = [];
    for (const make of THINGS) {
      await pause();
      things.push(make(font));
    }
    scene.add(phone, ...things.map((t) => t.group));
    const last = things.length - 1;

    return ({ seconds: now, width, height }) => {
      const p = progress.get();
      const seconds = calm ? 0 : now % 3600;
      // Same width as the page's lg layout, where the words move beside the phone.
      const wide = width >= 1024;
      camera.position.set(0, 0, wide ? 11.2 : 14.5);
      const tall = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      const span = (tall * width) / height;
      const fit = Math.min(1, span / (wide ? 7 : 3));
      const together = smooth(ALL[0], ALL[1], p);

      phone.rotation.set(pose.rx(p), pose.ry(p), 0);
      phone.position.y = mix(wide ? 0 : -0.3, 0, together) + Math.sin(seconds * 0.9) * 0.03;
      phone.scale.setScalar(fit * mix(wide ? 1.12 : 0.92, wide ? 0.92 : 0.45, together));
      voice.beat(seconds);

      things.forEach(({ group, act }, i) => {
        const t = (p - FIRST) / STEP - i;
        const out = smooth(-0.08, 0.34, t) * (i === last ? 1 : 1 - smooth(0.76, 1.04, t));
        const home = smooth(ALL[0] + i * 0.01, ALL[1] - 0.05 + i * 0.01, p);
        const shown = Math.max(out, home);
        group.visible = shown > 0.002;
        if (!group.visible) return;
        const [x, y] = SPOTS[i];
        const front = wide ? { x: Math.min(2.45, span * 0.3), y: 0, z: 0.4 } : { x: 0, y: -1.5, z: 1.2 };
        group.position.set(
          mix(front.x * out, (x - 0.5) * span, home),
          mix(front.y * out + Math.sin(out * Math.PI) * 0.25, (0.5 - y) * tall, home) + Math.sin(seconds * 1.1 + i * 1.7) * 0.035,
          mix(mix(0.1, front.z, out), 0, home),
        );
        group.rotation.set(0.12, mix(mix(-1.5, -0.28, out), x < 0.5 ? 0.22 : -0.22, home) + Math.sin(seconds * 0.7 + i) * 0.07, 0);
        group.scale.setScalar(Math.max(0.0001, shown * fit * mix(wide ? 1.35 : 1.15, wide ? 0.68 : 0.58, home)));
        act(clamp(Math.max(t, home)), seconds);
      });
    };
  });
}
