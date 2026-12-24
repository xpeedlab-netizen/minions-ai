import * as THREE from "three";
import { C } from "./kit";

/** One light for every call our agents had made when this page was written. */
export const CALLS = 2100;

const vertex = /* glsl */ `
attribute vec4 aSeed;
attribute vec2 aNumber;
uniform float uTime, uGather, uForm, uTalk, uScale, uFit, uTall, uDot;
varying float vTeal, vGlow;

float ease(float t) { t = clamp(t, 0.0, 1.0); return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

void main() {
  // 1. Waiting: a wide, slow storm of ringing calls.
  float turn = aSeed.x * 6.2832 + uTime * (0.05 + aSeed.w * 0.05);
  float reach = 2.6 + pow(aSeed.y, 0.7) * 6.5;
  vec3 storm = vec3(cos(turn) * reach, (aSeed.z - 0.5) * 7.5 + sin(uTime * 0.5 + aSeed.w * 30.0) * 0.18, sin(turn) * reach * 0.75 - 1.0);

  // 2. Answered: one voice circling the phone.
  float a = aSeed.x * 6.2832 + uTime * 0.16;
  float voice = sin(a * 5.0 + uTime * 2.2) * sin(a * 3.0 - uTime * 1.4) + 0.5 * sin(a * 11.0 + uTime * 3.1);
  float band = (aSeed.z - 0.5);
  float r = 2.05 + band * band * band * 2.4;
  vec3 ring = vec3(cos(a) * r, voice * 0.3 * (0.35 + uTalk) * (0.4 + aSeed.y) + band * 0.35, sin(a) * r);
  ring.yz = mat2(0.955, -0.296, 0.296, 0.955) * ring.yz;
  ring.x *= uTall;

  // 3. Counted: every light takes its place in the number.
  vec3 number = vec3(aNumber * uFit, 0.0);
  number.z += sin(uTime * 1.1 + aNumber.x * 3.0) * 0.035;

  float g = ease(uGather * 1.6 - aSeed.w * 0.6);
  float f = ease(uForm * 1.7 - aSeed.y * 0.7);
  vec3 pos = mix(storm, ring, g);
  float twist = sin(g * 3.1416) * 1.4;
  pos.xz = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * pos.xz;
  pos = mix(pos, number, f);
  pos.z += sin(f * 3.1416) * (1.0 + aSeed.w * 1.8);

  vec4 eye = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * eye;
  float ringing = pow(max(0.0, sin(uTime * 2.4 + aSeed.w * 40.0)), 8.0) * (1.0 - g);
  vTeal = max(g * (1.0 - step(0.9, aSeed.w)), 0.0);
  vGlow = mix(0.5 + ringing, 0.85, g);
  vGlow = mix(vGlow, 1.0, f);
  // Keep the headline and the phone's screen clear of lights.
  vec2 spot = gl_Position.xy / gl_Position.w;
  float headline = 1.0 - smoothstep(0.75, 1.15, length((spot - vec2(0.0, 0.3)) / vec2(0.62, 0.62)));
  vGlow *= 1.0 - 0.94 * headline * (1.0 - smoothstep(0.0, 0.4, uGather));
  float overScreen = smoothstep(0.1, 0.5, pos.z) * (1.0 - smoothstep(0.9, 1.25, abs(pos.x)));
  vGlow *= 1.0 - overScreen * g * (1.0 - f);
  float near = step(0.965, aSeed.y);
  float size = mix(mix(3.0 + aSeed.y * 3.4 + ringing * 5.0 + near * 16.0, 3.4 + aSeed.y * 3.2, g), 1.0 * uDot, f);
  vGlow *= 1.0 - near * 0.72 * (1.0 - g);
  gl_PointSize = size * uScale / -eye.z;
}`;

const fragment = /* glsl */ `
uniform vec3 uCoral, uTealLight;
uniform float uFade;
varying float vTeal, vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float core = smoothstep(0.62, 0.42, d);
  float halo = pow(max(0.0, 1.0 - d), 2.2) * 0.55;
  float a = (core + halo) * vGlow * uFade;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(uCoral, uTealLight, vTeal), a);
  #include <colorspace_fragment>
}`;

/** Places for exactly CALLS dots inside the drawn number, evenly spaced. Width is 1 either side of 0. */
export function numberPlaces(text: string, font: string) {
  const w = 1200;
  const h = 420;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = 400;
  ctx.font = `700 ${size}px ${font}`;
  size *= Math.min(1, (w - 30) / ctx.measureText(text).width);
  ctx.font = `700 ${size}px ${font}`;
  ctx.fillText(text, w / 2, h / 2);
  const { data } = ctx.getImageData(0, 0, w, h);
  const collect = (gap: number) => {
    const spots: [number, number][] = [];
    for (let row = 0, y = 0; y < h; row++, y += gap * 0.866)
      for (let x = row % 2 ? gap / 2 : 0; x < w; x += gap)
        if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) spots.push([x, y]);
    return spots;
  };
  let gap = 20;
  let spots = collect(gap);
  while (spots.length < CALLS && gap > 2) spots = collect((gap *= 0.985));
  const out = new Float32Array(CALLS * 2);
  for (let i = 0; i < CALLS; i++) {
    const [x, y] = spots[Math.floor((i * spots.length) / CALLS)] ?? [w / 2, h / 2];
    out[i * 2] = (x - w / 2) / (w / 2);
    out[i * 2 + 1] = -(y - h / 2) / (w / 2);
  }
  return { places: out, gap: gap / (w / 2) };
}

export function makeLights({ places, gap }: ReturnType<typeof numberPlaces>) {
  const geometry = new THREE.BufferGeometry();
  const seeds = new Float32Array(CALLS * 4).map(() => Math.random());
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CALLS * 3), 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  geometry.setAttribute("aNumber", new THREE.BufferAttribute(places, 2));
  const uniforms = {
    uTime: { value: 0 }, uGather: { value: 0 }, uForm: { value: 0 }, uTalk: { value: 0 },
    uScale: { value: 1 }, uFit: { value: 1 }, uTall: { value: 1 }, uDot: { value: 1 }, uFade: { value: 1 },
    uCoral: { value: new THREE.Color(C.coral) }, uTealLight: { value: new THREE.Color(C.tealLight) },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms, gap };
}
