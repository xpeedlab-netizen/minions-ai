import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { voice } from "../talkSound";
import { C, clamp, mix } from "./kit";

const MANY = 620;
const SIZE = 0.5;

/** Evenly spread directions on a ball. */
function directions() {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: MANY }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / MANY;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(i * golden) * r, y, Math.sin(i * golden) * r);
  });
}

/** One small ball. There are hundreds, each a few pixels wide, so it shares its corners and has only as many as show. */
function bead() {
  const geometry = new THREE.IcosahedronGeometry(0.03, 1);
  geometry.deleteAttribute("uv");
  return mergeVertices(geometry);
}

/** Quick to rise, slow to fall: that is what makes it look like breath and not like a meter. */
const chase = (now: number, want: number, delta: number, up = 22, down = 6) => now + (want - now) * (1 - Math.exp(-delta * (want > now ? up : down)));

/**
 * Priya's voice as a ball of small balls. It leans to the pointer while it waits, draws in
 * while the visitor speaks, sends waves out while she does, swirls while it connects and beats with
 * every ring,
 * and turns slowly under a band of coral while she thinks.
 */
export function makeVoiceBall() {
  const spots = directions();
  const mesh = new THREE.InstancedMesh(bead(), new THREE.MeshStandardMaterial({ roughness: 0.3 }), MANY);
  mesh.frustumCulled = false;
  const calm = new THREE.Color(C.teal).lerp(new THREE.Color(C.tealLight), 0.55);
  const hers = new THREE.Color(C.cream);
  const theirs = new THREE.Color(C.coral);
  const warm = new THREE.Color("#ffd9b8");
  const colour = new THREE.Color();
  /** Teal to coral by way of a warm glow. Straight across, the middle is a dead grey. */
  const heat = (h: number) => (h > 0.5 ? colour.copy(warm).lerp(theirs, h * 2 - 1) : colour.copy(calm).lerp(warm, h * 2));
  const matrix = new THREE.Matrix4();
  const pull = new THREE.Vector3();
  let inward = 0;
  let outward = 0;
  let swirl = 0;
  let think = 0;
  let ring = 0;
  let phase = 0;

  const update = (seconds: number, delta: number, pointer: { x: number; y: number }) => {
    const level = voice.who === "nobody" ? 0 : voice.level();
    inward = chase(inward, voice.who === "visitor" ? level : 0, delta);
    outward = chase(outward, voice.who === "agent" ? level : 0, delta);
    swirl = chase(swirl, voice.opening ? 1 : 0, delta, 5, 3);
    think = chase(think, voice.thinking ? 1 : 0, delta, 5, 7);
    ring = chase(ring, voice.ring(), delta, 26, 7);
    phase += delta * (0.9 + outward * 5 + think * 0.8);
    mesh.rotation.y += delta * (0.18 + swirl * 3.2 + think * 1.3);
    const near = clamp(Math.hypot(pointer.x, pointer.y) * 3);
    // The pointer's side of the ball, seen from inside the turning ball.
    pull.set(pointer.x * 2.6, -pointer.y * 2.6, 0.55).normalize().applyAxisAngle(THREE.Object3D.DEFAULT_UP, -mesh.rotation.y);
    for (let i = 0; i < MANY; i++) {
      const d = spots[i];
      const ripple = Math.sin(d.x * 5 + phase * 1.7) * Math.sin(d.y * 6 - phase * 1.3) * Math.sin(d.z * 5 + phase);
      const wave = 0.5 + 0.5 * Math.sin(d.y * 7 + d.x * 2 - phase * 2.4);
      const magnet = Math.max(0, d.dot(pull)) ** 4 * near * (1 - Math.max(inward, outward));
      const r = SIZE * (1 + ripple * 0.09 + magnet * 0.34 + outward * wave * 0.5 - inward * (0.2 + wave * 0.24) - swirl * 0.12 + ring * (0.08 + wave * 0.24) - think * (0.06 + 0.05 * Math.sin(seconds * 3.4)));
      const s = 1 + magnet * 0.5 + outward * wave * 0.55 + inward * 0.25 + ring * wave * 0.4;
      matrix.makeScale(s, s, s).setPosition(d.x * r, d.y * r, d.z * r);
      mesh.setMatrixAt(i, matrix);
      heat(clamp(inward * 2.4 * mix(0.6, 1, wave) + magnet * 0.9 + think * mix(0.12, 0.95, wave) + ring * mix(0.25, 0.8, wave))).lerp(hers, clamp(outward * wave * 1.6));
      mesh.setColorAt(i, colour);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  update(0, 0.016, { x: 0, y: 0 });
  return { mesh, update, loud: () => Math.max(inward, outward, ring * 0.7), ring: () => ring };
}
