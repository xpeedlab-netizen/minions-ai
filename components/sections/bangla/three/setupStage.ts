import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import type { Lang } from "@/lib/data/bangla-copy";
import type { Pause } from "../loadQueue";
import { C, block, mix, paint, run, smooth, solid } from "./kit";
import { daylight, lights } from "./daylight";
import { LETTER, TICK, agent, badge, handset, sack, show } from "./props";

const APART = 4.6;

function paper() {
  const group = new THREE.Group();
  group.add(solid(block(0.72, 0.95, 0.05, 0.03), paint(C.white, 0.6)));
  for (let i = 0; i < 4; i++) group.add(solid(block(i === 3 ? 0.28 : 0.48, 0.06, 0.02, 0.01), paint(i ? C.tealLight : C.coral, 0.5), [i === 3 ? -0.1 : 0, 0.28 - i * 0.18, 0.03]));
  return group;
}

/** Papers, products and old recordings go into the agent. */
function gather() {
  const group = new THREE.Group();
  const helper = agent(0.72);
  helper.group.position.set(0, 0.95, -0.2);
  const goods = sack();
  const phone = handset();
  phone.lit.color.set(C.tealLight);
  phone.lit.emissive.set(C.teal);
  const things = [{ o: paper(), x: -1.35, y: 1.7 }, { o: goods, x: 1.3, y: 1.85 }, { o: phone.group, x: -1.25, y: 0.1 }];
  group.add(helper.group, ...things.map((t) => t.o));
  const update = (p: number, s: number) => {
    things.forEach(({ o, x, y }, i) => {
      const into = smooth(0.12 + i * 0.07, 0.36 + i * 0.07, p);
      o.position.set(mix(x, 0, into), mix(y, 0.9, into) + Math.sin(s * 1.2 + i * 2) * 0.05, mix(0.6, -0.1, into) + Math.sin(into * Math.PI) * 0.6);
      o.rotation.set(0, mix(0.35 - i * 0.3, i * 0.5, into), mix(0.12, 0.6, into));
      o.scale.setScalar(Math.max(0.0001, 1 - into));
    });
    helper.group.scale.setScalar(1 + 0.07 * Math.sin(smooth(0.3, 0.56, p) * Math.PI * 3));
    helper.beat(s);
  };
  return { group, update };
}

/** Question after question circles it, and each one gets passed. */
function test() {
  const group = new THREE.Group();
  const helper = agent(0.62);
  helper.group.position.y = 1.1;
  const orbit = new THREE.Group();
  orbit.position.y = 1.1;
  const spots = Array.from({ length: 6 }, (_, i) => {
    const holder = new THREE.Group();
    const ask = badge(C.coral, LETTER("?", C.white, "sans-serif"), 0.23);
    const pass = badge(C.teal, TICK(), 0.25);
    holder.add(ask, pass);
    orbit.add(holder);
    return { holder, ask, pass, turn: (i * Math.PI) / 3 };
  });
  group.add(helper.group, orbit);
  const update = (p: number, s: number) => {
    spots.forEach(({ holder, ask, pass, turn }, i) => {
      const a = turn + s * 0.16 + p * 1.6;
      holder.position.set(Math.sin(a) * 1.18, Math.cos(a) * 1.0, 0.1);
      const at = 0.4 + i * 0.045;
      ask.scale.setScalar(Math.max(0.0001, 1 - smooth(at - 0.04, at, p)));
      show(pass, at, p);
    });
    helper.beat(s);
  };
  return { group, update };
}

/** Then it rings everyone. */
function launch() {
  const group = new THREE.Group();
  const helper = agent(0.66);
  helper.group.position.set(0, 1.75, -0.55);
  const phones = [-1.3, -0.65, 0, 0.65, 1.3].map((x, i) => {
    const one = handset();
    one.group.scale.setScalar(0.78);
    one.group.position.set(x, 0, 0.75 - Math.abs(i - 2) * 0.22);
    one.group.rotation.y = -x * 0.25;
    group.add(one.group);
    return one;
  });
  group.add(helper.group);
  const from = new THREE.Color("#5b6c71");
  const to = new THREE.Color(C.teal);
  const update = (p: number, s: number) => {
    phones.forEach(({ group: o, lit }, i) => {
      const on = smooth(0.62 + i * 0.05, 0.7 + i * 0.05, p);
      lit.color.copy(from).lerp(to, on);
      lit.emissive.copy(lit.color);
      o.position.y = Math.sin(on * Math.PI) * 0.3;
    });
    helper.beat(s);
  };
  return { group, update };
}

/** The three setup steps, side by side, in one picture. */
export async function mountSetup(canvas: HTMLCanvasElement, progress: MotionValue<number>, _: Lang, pause: Pause) {
  return run(canvas, 22, pause, async ({ renderer, scene, camera }) => {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    scene.environment = daylight(renderer);
    scene.environmentIntensity = 0.85;
    const sun = lights(scene);
    Object.assign(sun.shadow.camera, { left: -8, right: 8 });
    const steps: ReturnType<typeof gather>[] = [];
    for (const make of [gather, test, launch]) {
      await pause();
      const step = make();
      step.group.position.x = (steps.length - 1) * APART;
      scene.add(step.group);
      steps.push(step);
    }
    return ({ seconds, width, height }) => {
      const p = progress.get();
      // Far enough that three sets fill the width exactly, so each stands over its own step.
      const back = (APART * 3) / (2 * Math.tan((camera.fov * Math.PI) / 360) * (width / height));
      camera.position.set(mix(1.2, -1.2, p), 2.6, back);
      camera.lookAt(0, 1.15, 0);
      steps.forEach((step) => step.update(p, seconds));
    };
  });
}
