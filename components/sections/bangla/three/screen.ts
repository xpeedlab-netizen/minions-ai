import * as THREE from "three";
import { call, sampleCall, type Lang } from "@/lib/data/bangla-copy";
import { spans } from "../callTiming";
import { C, clamp, mix, smooth } from "./kit";

const W = 720;
const H = 1580;
const SIDE = 44;

type Ctx = CanvasRenderingContext2D;

function wrap(ctx: Ctx, text: string, width: number) {
  const lines: string[][] = [[]];
  for (const word of text.split(" ")) {
    const line = lines[lines.length - 1];
    if (line.length && ctx.measureText([...line, word].join(" ")).width > width) lines.push([word]);
    else line.push(word);
  }
  return lines;
}

function handset(ctx: Ctx, x: number, y: number, size: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size / 24, size / 24);
  ctx.translate(-12, -12);
  ctx.fill(new Path2D("M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"));
  ctx.restore();
}

function drawRinging(ctx: Ctx, font: string, lang: Lang, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,107,74,0.16)";
  for (const r of [230, 172]) {
    ctx.beginPath();
    ctx.arc(W / 2, 560, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = C.coral;
  ctx.beginPath();
  ctx.arc(W / 2, 560, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.ink;
  handset(ctx, W / 2, 560, 116, 0);
  ctx.fillStyle = C.white;
  ctx.font = `600 78px ${font}`;
  ctx.fillText(call.incoming[lang], W / 2, 920);
  for (const [x, colour, turn] of [[190, C.coral, 2.36], [530, C.tealLight, 0]] as const) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, 1330, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.ink;
    handset(ctx, x, 1330, 70, turn);
  }
  ctx.restore();
}

type Bubble = { lines: string[][]; w: number; h: number; y: number; mine: boolean; from: number; to: number; words: number };

function layout(ctx: Ctx, font: string): Bubble[] {
  ctx.font = `500 42px ${font}`;
  let y = 0;
  return sampleCall.map((line, i) => {
    const lines = wrap(ctx, line.bn, 470);
    const w = Math.max(...lines.map((l) => ctx.measureText(l.join(" ")).width)) + 60;
    const h = lines.length * 58 + 42;
    const bubble = { lines, w, h, y, mine: line.who === "agent", ...spans[i], words: line.bn.split(" ").length };
    y += h + 24;
    return bubble;
  });
}

/** Draws a bubble twice: as it looks, and as a map of when each part of it is spoken. */
function drawBubble(look: Ctx, when: Ctx, b: Bubble) {
  const x = b.mine ? SIDE : W - SIDE - b.w;
  const shape = (ctx: Ctx) => {
    ctx.beginPath();
    ctx.roundRect(x, b.y, b.w, b.h, b.mine ? [36, 36, 36, 10] : [36, 36, 10, 36]);
    ctx.fill();
  };
  const time = (t: number) => Math.round(clamp(t) * 255);
  look.fillStyle = b.mine ? C.teal : C.cream;
  shape(look);
  // Red: when the word is said. Green: when the bubble arrives. Blue: whose bubble it is.
  const stamp = (t: number) => `rgb(${time(t)},${time(b.from)},${b.mine ? 0 : 255})`;
  when.fillStyle = stamp(b.from);
  when.fillRect(x - 4, b.y - 4, b.w + 8, b.h + 8);
  look.fillStyle = b.mine ? C.white : C.ink;
  let n = 0;
  b.lines.forEach((words, row) => {
    let at = x + 30;
    for (const word of words) {
      const wide = look.measureText(`${word} `).width;
      look.fillText(word, at, b.y + 64 + row * 58);
      when.fillStyle = stamp(mix(b.from, b.to, n++ / b.words));
      when.fillRect(at - 2, b.y + 18 + row * 58, wide, 58);
      at += wide;
    }
  });
}

function sheet(height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = height;
  return canvas.getContext("2d") as Ctx;
}

function picture(ctx: Ctx) {
  const texture = new THREE.CanvasTexture(ctx.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function base(ctx: Ctx) {
  ctx.fillStyle = "#0b181c";
  ctx.fillRect(0, 0, W, H);
}

function island(ctx: Ctx) {
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.roundRect(W / 2 - 105, 42, 210, 62, 31);
  ctx.fill();
}

const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const fragment = /* glsl */ `
uniform sampler2D uRing, uCall, uTalk, uWhen;
uniform float uAnswered, uT, uTime, uScroll, uLength, uWords;
uniform vec3 uCoral, uTeal, uCream;
varying vec2 vUv;

float bar(vec2 at) {
  float i = floor(at.x / 14.4);
  if (i < 0.0 || i > 43.0) return 0.0;
  float loud = abs(sin(i * 0.9 + uTime * 5.0) * sin(i * 0.37 - uTime * 3.2)) * (0.35 + 0.65 * sin(i / 43.0 * 3.1416));
  float h = 4.0 + loud * 46.0;
  vec2 q = abs(vec2(at.x - (i + 0.5) * 14.4, at.y)) - vec2(0.0, h);
  float d = length(max(q, 0.0)) - 4.0;
  return 1.0 - smoothstep(-0.8, 0.8, d);
}

void main() {
  vec2 px = vec2(vUv.x * ${W}.0, (1.0 - vUv.y) * ${H}.0);
  vec3 call = texture2D(uCall, vUv).rgb;
  call = mix(call, uCoral, bar(px - vec2(44.0, 330.0)) * uWords);
  float y = px.y - 470.0 + uScroll;
  // Sampled everywhere, then masked: a texture read inside an "if" leaves seams at its edge.
  vec2 uv = vec2(vUv.x, 1.0 - y / uLength);
  vec4 look = texture2D(uTalk, uv);
  vec3 when = texture2D(uWhen, uv).rgb;
  float inside = step(1.0, y) * step(y, uLength - 1.0) * smoothstep(440.0, 470.0, px.y);
  float said = smoothstep(when.r, when.r + 0.025, uT);
  float here = when.g < 0.01 ? 1.0 : smoothstep(when.g - 0.035, when.g + 0.01, uT);
  vec3 ground = mix(uTeal, uCream, step(0.5, when.b));
  vec3 ink = mix(ground, look.rgb, mix(0.3, 1.0, said));
  call = mix(call, ink, look.a * here * inside * uWords);
  gl_FragColor = vec4(mix(texture2D(uRing, vUv).rgb, call, uAnswered), 1.0);
  #include <colorspace_fragment>
}`;

/** The agent's name on an otherwise empty screen, for scenes that put a 3D voice on it. */
export function makeNameScreen(font: string, lang: Lang) {
  const ctx = sheet(H);
  base(ctx);
  ctx.textAlign = "center";
  ctx.fillStyle = C.white;
  ctx.font = `600 84px ${font}`;
  ctx.fillText(call.agent[lang], W / 2, 330);
  island(ctx);
  return new THREE.MeshBasicMaterial({ map: picture(ctx), toneMapped: false });
}

/**
 * The phone's picture. Everything is drawn once; after that the graphics card reveals the
 * conversation word by word, so a frame costs nothing extra while the call plays.
 * Without `words` the answered screen holds only the name, for the 3D voice to stand on.
 */
export function makeScreen(font: string, lang: Lang, words = true) {
  const ring = sheet(H);
  base(ring);
  drawRinging(ring, font, lang, 1);
  island(ring);

  const head = sheet(H);
  base(head);
  head.textAlign = "center";
  head.fillStyle = C.white;
  head.font = `600 60px ${font}`;
  head.fillText(call.agent[lang], W / 2, 215);
  island(head);

  const bubbles = layout(sheet(8), font);
  const end = bubbles[bubbles.length - 1];
  const length = Math.ceil(end.y + end.h + 8);
  const look = sheet(length);
  const when = sheet(length);
  look.font = `500 42px ${font}`;
  bubbles.forEach((b) => drawBubble(look, when, b));
  const times = new THREE.CanvasTexture(when.canvas);
  times.minFilter = times.magFilter = THREE.NearestFilter;
  times.generateMipmaps = false;

  const hidden = Math.max(0, length - (H - 470 - 70));
  const uniforms = {
    uRing: { value: picture(ring) }, uCall: { value: picture(head) }, uTalk: { value: picture(look) }, uWhen: { value: times },
    uAnswered: { value: 0 }, uT: { value: 0 }, uTime: { value: 0 }, uScroll: { value: 0 }, uLength: { value: length }, uWords: { value: words ? 1 : 0 },
    uCoral: { value: new THREE.Color(C.coral) }, uTeal: { value: new THREE.Color(C.teal) }, uCream: { value: new THREE.Color(C.cream) },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms });
  const update = (answered: number, t: number, seconds: number) => {
    uniforms.uAnswered.value = answered;
    uniforms.uT.value = t;
    uniforms.uTime.value = seconds;
    uniforms.uScroll.value = hidden * smooth(0.42, 0.82, t);
  };
  const textures = [uniforms.uRing, uniforms.uCall, uniforms.uTalk, uniforms.uWhen].map((u) => u.value);
  return { material, textures, update };
}
