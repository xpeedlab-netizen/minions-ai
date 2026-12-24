import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import type { Lang } from "@/lib/data/bangla-copy";
import type { Pause } from "../loadQueue";
import { C, clamp, mix, run, smooth, studio } from "./kit";

/** One ball is one call. Enough for the biggest answer, "1,000+". */
const MOST = 1600;
const FALL = 0.5;
const HOP = 0.32;
/** Seconds until a ball that has landed goes from "ringing" to "answered". */
const COOL = 1.1;

/** The same scatter on every visit. */
function dice(seed: number) {
  let n = seed;
  return () => (n = (n * 48271) % 2147483647) / 2147483647;
}

/** Where each ball rests, in the order they arrive, so any number of them makes a neat heap. */
function heap() {
  const roll = dice(11);
  const spots: { x: number; y: number; z: number; order: number }[] = [];
  for (let layer = 0; layer < 16; layer++) {
    // Balls settle in the hollows of the layer below.
    const shift = (layer % 2) * 0.5;
    for (let i = -18; i <= 18; i++) {
      for (let j = -5; j <= 5; j++) {
        const x = i + shift;
        const z = j + shift;
        const order = layer * 0.8 + (x * x) / 17 + (z * z) / 2.4 + roll() * 1.5;
        spots.push({ x: x + (roll() - 0.5) * 0.42, y: 0.5 + layer * 0.72 + (layer ? (roll() - 0.5) * 0.2 : 0), z: z + (roll() - 0.5) * 0.42, order });
      }
    }
  }
  return spots.sort((a, b) => a.order - b.order).slice(0, MOST);
}

/** Height above its resting place: a fall, one small hop, then still. */
function above(age: number, from: number) {
  if (age < FALL) return from * (1 - (age / FALL) ** 2);
  const t = (age - FALL) / HOP;
  return t < 1 ? 4 * t * (1 - t) * 0.45 : 0;
}

/** All the balls, and how long each has been there. */
function makeBalls() {
  const spots = heap();
  const roll = dice(5);
  const from = spots.map(() => 5 + roll() * 3);
  const age = new Float32Array(MOST);
  const size = new Float32Array(MOST);
  const rung = new Float32Array(MOST).fill(-9);
  const balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 2), new THREE.MeshStandardMaterial({ roughness: 0.32 }), MOST);
  balls.frustumCulled = false;
  const calm = spots.map(() => new THREE.Color(C.teal).lerp(new THREE.Color(C.tealLight), 0.35 + roll() * 0.65));
  const hot = new THREE.Color(C.coral);
  const warm = new THREE.Color("#ffd9b8");
  const colour = new THREE.Color();
  /** Orange to teal by way of a warm glow. Straight across, the middle is a dead grey. */
  const heat = (i: number, h: number) => (h > 0.5 ? colour.copy(warm).lerp(hot, h * 2 - 1) : colour.copy(calm[i]).lerp(warm, h * 2));
  const matrix = new THREE.Matrix4();

  const place = (i: number, seconds: number) => {
    const { x, y, z } = spots[i];
    const ring = clamp(1 - (seconds - rung[i]) / 1.4);
    matrix.makeScale(size[i], size[i], size[i]);
    matrix.setPosition(x, y + above(age[i], from[i]), z);
    balls.setMatrixAt(i, matrix);
    balls.setColorAt(i, heat(i, Math.max(1 - smooth(FALL, FALL + COOL, age[i]), smooth(0, 0.6, ring))));
  };
  const update = (shown: number, seconds: number, delta: number) => {
    let moved = false;
    let last = 0;
    for (let i = 0; i < MOST; i++) {
      const here = i < shown;
      if (here || size[i] > 0) last = i + 1;
      const resting = here ? age[i] > FALL + COOL && size[i] === 1 && seconds - rung[i] > 1.6 : size[i] === 0;
      if (resting) continue;
      size[i] = clamp(size[i] + (here ? delta * 7 : -delta * 5));
      age[i] = size[i] === 0 ? 0 : age[i] + delta;
      place(i, seconds);
      moved = true;
    }
    // Only the balls that are there get drawn.
    balls.count = last;
    if (!moved) return;
    balls.instanceMatrix.needsUpdate = true;
    if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
  };
  for (let i = 0; i < MOST; i++) place(i, 0);
  /** Lights a ball up as if that call just came in. */
  const ring = (i: number, seconds: number) => (rung[i] = seconds);
  return { balls, update, ring };
}

/** A day of calls, piled up. `amount` is how many. */
export async function mountPile(canvas: HTMLCanvasElement, amount: MotionValue<number>, _: Lang, pause: Pause) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return run(canvas, 16, pause, async ({ renderer, scene, camera }) => {
    scene.environment = studio(renderer, "#33484d", [
      { at: [0, 9, 3], size: [12, 6], power: 7 },
      { at: [-8, 3, 5], size: [3, 7], power: 4 },
      { at: [8, 2, 4], size: [3, 6], power: 2.5, colour: C.sand },
    ]);
    await pause();
    const { balls, update, ring } = makeBalls();
    scene.add(balls);
    const roll = dice(23);
    let shown = 0;
    let nextRing = 0;
    return ({ seconds, delta, width, height }) => {
      const want = amount.get();
      // They pour in at a capped speed, so a thousand balls don't drop as one lump.
      shown = still ? want : shown + clamp((want - shown) * 3.2, -2400, 950) * delta;
      if (Math.abs(want - shown) < 0.5) shown = want;
      if (!still && seconds > nextRing) {
        ring(Math.floor(roll() * shown), seconds);
        nextRing = seconds + mix(0.7, 0.12, shown / MOST);
      }
      update(shown, seconds, still ? 9 : delta);
      // It steps back as the heap grows, but less than the heap grows, so more still looks like more.
      const wide = mix(13, 34, Math.cbrt(shown / MOST) ** 1.6);
      const tall = (wide * height) / width;
      const back = tall / (2 * Math.tan((camera.fov * Math.PI) / 360));
      // Level with the middle of the picture, so the floor sits on the bottom edge: the top of the form.
      const turn = still ? 0 : Math.sin(seconds * 0.25) * 0.12;
      camera.position.set(Math.sin(turn) * back, tall / 2, Math.cos(turn) * back);
      camera.lookAt(0, tall / 2, 0);
    };
  });
}
