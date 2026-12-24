import * as THREE from "three";
import { cancelFrame, frame } from "framer-motion";
import { isBuilding, type Pause } from "../loadQueue";
import { isResting } from "../scroll";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Brand tokens from app/globals.css, for materials. */
export const C = {
  ink: "#12242a",
  teal: "#0e5c63",
  tealLight: "#4db8bf",
  coral: "#ff6b4a",
  cream: "#fff8f0",
  sand: "#efe6da",
  white: "#ffffff",
};

export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 to 1 between two points, easing at both ends. */
export function smooth(from: number, to: number, x: number) {
  const t = clamp((x - from) / (to - from));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
/** Grows from nothing, goes a touch past full size, then settles. */
export function pop(at: number, x: number, length = 0.1) {
  const t = clamp((x - at) / length) - 1;
  return Math.max(0.0001, 1 + 2.4 * t * t * t + 1.4 * t * t);
}

/** A curve through keyframes that keeps its speed at every key, so nothing stops and starts. */
export function track(keys: [at: number, value: number][]) {
  const slope = keys.map((_, i) => {
    const a = keys[Math.max(0, i - 1)];
    const b = keys[Math.min(keys.length - 1, i + 1)];
    const here = keys[i][1];
    // Flat at the ends and at every peak, so it never overshoots a key.
    if (i === 0 || i === keys.length - 1 || (here - a[1]) * (b[1] - here) <= 0) return 0;
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (x: number) => {
    if (x <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (x > keys[i][0]) continue;
      const [x0, y0] = keys[i - 1];
      const [x1, y1] = keys[i];
      const d = x1 - x0;
      const t = (x - x0) / d;
      const t2 = t * t;
      const t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * d * slope[i - 1] + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * d * slope[i];
    }
    return keys[keys.length - 1][1];
  };
}

/** A photographer's studio: dark or bright walls with softboxes, used only for reflections. */
export function studio(renderer: THREE.WebGLRenderer, wall: string, lamps: { at: [number, number, number]; size: [number, number]; power: number; colour?: string }[]) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(wall);
  for (const { at, size, power, colour = C.white } of lamps) {
    const lamp = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    lamp.position.set(...at);
    lamp.lookAt(0, 0, 0);
    room.add(lamp);
  }
  const maker = new THREE.PMREMGenerator(renderer);
  const { texture } = maker.fromScene(room, 0.02);
  maker.dispose();
  release(room);
  return texture;
}

/** Frees everything a scene put on the graphics card. */
export function release(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    for (const m of [mesh.material ?? []].flat()) {
      for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
      for (const u of Object.values((m as THREE.ShaderMaterial).uniforms ?? {})) if (u.value instanceof THREE.Texture) u.value.dispose();
      m.dispose();
    }
  });
}

export type Frame = { seconds: number; delta: number; width: number; height: number };
export type View = { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera };

/** Puts every shape, picture and shader on the graphics card a few at a time, so nothing hitches when it first appears. */
async function warmUp({ renderer, scene, camera }: View, pause: Pause) {
  await renderer.compileAsync(scene, camera);
  const before = new Map<THREE.Object3D, boolean>();
  const drawn: THREE.Object3D[] = [];
  scene.traverse((o) => {
    before.set(o, o.visible);
    const draws = "material" in o;
    if (draws) drawn.push(o);
    o.visible = !draws;
  });
  for (let i = 0; i < drawn.length; i += 5) {
    await pause();
    const few = drawn.slice(i, i + 5);
    few.forEach((o) => (o.visible = true));
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    few.forEach((o) => (o.visible = false));
  }
  before.forEach((visible, o) => (o.visible = visible));
  renderer.clear();
}

/**
 * Runs a 3D scene on framer's own frame loop, so it moves in step with the page text.
 * It sleeps off screen, and lowers its resolution if the device can't keep up.
 * `build` returns the frame function; if that one returns true, it has done its own drawing.
 * It should `pause` between its heavy pieces.
 */
export async function run(canvas: HTMLCanvasElement, fov: number, pause: Pause, build: (view: View) => Promise<(f: Frame) => boolean | void>) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  await pause();
  const draw = await build({ renderer, scene, camera });
  await pause();
  const box = canvas.parentElement ?? canvas;
  let ratio = Math.min(window.devicePixelRatio || 1, 1.75);
  let last = 0;
  let slow = 0;
  let frames = 0;
  let tooSlow = false;

  const size = () => {
    if (!box.clientWidth || !box.clientHeight) return;
    // Phones refuse to draw taller than 4096 pixels.
    // Both at once: setting the ratio and the size apart makes the browser rebuild the canvas twice.
    renderer.setDrawingBufferSize(box.clientWidth, box.clientHeight, Math.min(ratio, 4096 / box.clientHeight));
    camera.aspect = box.clientWidth / box.clientHeight;
    camera.updateProjectionMatrix();
  };
  const watchSpeed = (ms: number) => {
    // A new resolution takes a few frames' time itself, so it waits until nobody is scrolling.
    if (tooSlow && isResting()) {
      tooSlow = false;
      ratio = Math.max(0.8, ratio - 0.25);
      size();
    }
    if (ms > 250 || isBuilding()) return;
    frames++;
    if (ms > 21) slow++;
    if (frames < 50) return;
    if (slow > 20 && ratio > 0.8) tooSlow = true;
    frames = slow = 0;
  };
  const tick = ({ timestamp }: { timestamp: number }) => {
    const ms = last ? timestamp - last : 16;
    last = timestamp;
    watchSpeed(ms);
    const drawn = draw({ seconds: timestamp / 1000, delta: Math.min(ms, 50) / 1000, width: box.clientWidth, height: box.clientHeight });
    if (!drawn) renderer.render(scene, camera);
  };

  size();
  await pause();
  await warmUp({ renderer, scene, camera }, pause);
  tick({ timestamp: performance.now() });
  last = 0;
  const resize = new ResizeObserver(size);
  resize.observe(box);
  const seen = new IntersectionObserver((entries) => {
    // A jump can queue several entries at once. Only the newest is true.
    const entry = entries[entries.length - 1];
    cancelFrame(tick);
    last = 0;
    if (entry.isIntersecting) frame.render(tick, true);
  }, { rootMargin: "20%" });
  seen.observe(box);

  return () => {
    cancelFrame(tick);
    resize.disconnect();
    seen.disconnect();
    release(scene);
    scene.environment?.dispose();
    renderer.dispose();
  };
}

export function paint(colour: string, roughness = 0.55, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color: colour, roughness, metalness });
}

export function solid(geometry: THREE.BufferGeometry, material: THREE.Material, at: [number, number, number] = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export const block = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

export function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
