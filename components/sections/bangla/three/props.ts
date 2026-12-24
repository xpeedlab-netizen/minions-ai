import * as THREE from "three";
import { C, block, paint, pop, solid } from "./kit";

/* Things the problem scenes are built from. Everything stands on y = 0. */

/** A drawn sign (a tick, a question mark) on a clear square. */
export function sign(draw: (ctx: CanvasRenderingContext2D) => void, size = 0.5) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = 34;
  draw(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
}

const stroke = (colour: string, path: string) => (ctx: CanvasRenderingContext2D) => {
  ctx.strokeStyle = colour;
  ctx.stroke(new Path2D(path));
};
export const TICK = (colour: string = C.white) => stroke(colour, "M58 134L108 184L200 80");
export const CROSS = (colour: string = C.white) => stroke(colour, "M76 76L180 180M180 76L76 180");
export const HANDSET = (colour: string = C.white) => (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = colour;
  ctx.translate(38, 38);
  ctx.scale(7.5, 7.5);
  ctx.fill(new Path2D("M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"));
};
export const LETTER = (text: string, colour: string, font: string) => (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = colour;
  ctx.font = `700 190px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 138);
};

/** A round badge with a sign on its face, facing the viewer. */
export function badge(colour: string, draw: (ctx: CanvasRenderingContext2D) => void, r = 0.3) {
  const group = new THREE.Group();
  const disc = solid(new THREE.CylinderGeometry(r, r, 0.12, 48), paint(colour, 0.35));
  disc.rotation.x = Math.PI / 2;
  const face = sign(draw, r * 1.35);
  face.position.z = 0.064;
  group.add(disc, face);
  return group;
}

/** Our agent: a teal disc with a moving voice in it. `beat` animates the voice. */
export function agent(r = 0.72) {
  const group = new THREE.Group();
  const body = solid(new THREE.CylinderGeometry(r, r, 0.26, 72), paint(C.teal, 0.28, 0.15));
  body.rotation.x = Math.PI / 2;
  const rim = solid(new THREE.TorusGeometry(r, 0.045, 16, 72), paint(C.tealLight, 0.25, 0.3), [0, 0, 0.12]);
  const bars = [0.42, 0.78, 1, 0.66, 0.36].map((h, i) => {
    const bar = solid(new THREE.CapsuleGeometry(0.052 * (r / 0.72), h * r * 0.8, 6, 14), paint(C.white, 0.4), [(i - 2) * r * 0.27, 0, 0.16]);
    group.add(bar);
    return bar;
  });
  group.add(body, rim);
  return { group, beat: (seconds: number) => bars.forEach((bar, i) => (bar.scale.y = 0.62 + 0.38 * Math.sin(seconds * 6 + i * 1.7) * Math.sin(seconds * 2.3 + i))) };
}

export function parcel(size = 0.8) {
  const group = new THREE.Group();
  const card = paint("#d3a777", 0.8);
  group.add(solid(block(size, size * 0.76, size, 0.05), card, [0, size * 0.38, 0]));
  group.add(solid(block(size * 0.2, size * 0.775, size * 1.012, 0.02), paint(C.coral, 0.5), [0, size * 0.38, 0]));
  return group;
}

export function shop() {
  const group = new THREE.Group();
  group.add(solid(block(1.7, 1.25, 1.1, 0.07), paint(C.white, 0.6), [0, 0.625, 0]));
  group.add(solid(block(0.44, 0.78, 0.06, 0.03), paint(C.ink, 0.35), [0.48, 0.41, 0.55]));
  group.add(solid(block(0.78, 0.56, 0.06, 0.03), paint(C.tealLight, 0.15, 0.1), [-0.3, 0.52, 0.55]));
  for (let i = 0; i < 6; i++) {
    const strip = solid(block(0.31, 0.08, 0.62, 0.035), paint(i % 2 ? C.white : C.teal, 0.5), [(i - 2.5) * 0.3, 1.14, 0.76]);
    strip.rotation.x = 0.42;
    group.add(strip);
  }
  return group;
}

export function house() {
  const group = new THREE.Group();
  group.add(solid(block(1.35, 1.1, 1.15, 0.06), paint(C.white, 0.6), [0, 0.55, 0]));
  const gable = new THREE.Shape();
  gable.moveTo(-0.86, 0).lineTo(0.86, 0).lineTo(0, 0.72).closePath();
  const roof = solid(new THREE.ExtrudeGeometry(gable, { depth: 1.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4 }), paint(C.ink, 0.5), [0, 1.08, -0.65]);
  group.add(roof);
  group.add(solid(block(0.36, 0.66, 0.06, 0.03), paint(C.teal, 0.45), [0, 0.35, 0.58]));
  return group;
}

/** A person, as plain as a board-game piece. */
export function person(colour: string = C.ink, h = 1) {
  const group = new THREE.Group();
  const skin = paint(colour, 0.42);
  group.add(solid(new THREE.CapsuleGeometry(0.27 * h, 0.42 * h, 10, 32), skin, [0, 0.48 * h, 0]));
  group.add(solid(new THREE.SphereGeometry(0.22 * h, 36, 24), skin, [0, 1.16 * h, 0]));
  return group;
}

export function sack() {
  const group = new THREE.Group();
  group.add(solid(block(0.86, 0.3, 0.6, 0.15), paint(C.white, 0.75), [0, 0.15, 0]));
  const tie = solid(block(0.24, 0.306, 0.606, 0.15), paint(C.teal, 0.6), [0, 0.15, 0]);
  // It sits inside the sack's own shadow.
  tie.castShadow = false;
  group.add(tie);
  return group;
}

/** A small phone whose screen can change colour. Its foot is at y = 0. */
export function handset() {
  const group = new THREE.Group();
  const lit = new THREE.MeshStandardMaterial({ color: C.coral, emissive: C.coral, emissiveIntensity: 0.35, roughness: 0.3 });
  group.add(solid(block(0.56, 1.08, 0.1, 0.09), paint(C.ink, 0.3, 0.4), [0, 0.54, 0]));
  const screen = solid(block(0.48, 0.98, 0.03, 0.07), lit, [0, 0.54, 0.045]);
  screen.castShadow = false;
  const icon = sign(HANDSET(), 0.34);
  icon.position.set(0, 0.56, 0.064);
  group.add(screen, icon);
  return { group, lit };
}

export const show = (o: THREE.Object3D, at: number, p: number) => {
  o.scale.setScalar(pop(at, p));
  o.visible = p > at;
};
