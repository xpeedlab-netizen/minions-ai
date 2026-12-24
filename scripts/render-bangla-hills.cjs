/*
 * Paints the grass hills behind the /bangla footer: one see-through WebP per ridge, far to near.
 * Run: node scripts/render-bangla-hills.cjs [output folder]   (needs Chrome and a global puppeteer)
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2] || path.join(__dirname, "../public/images/illustrations/bangla-hills");
const WIDTH = 2400;
const HEIGHT = 1100;

/* crest: height of the ridge line, 0 is the top. haze: how far it fades into the cream sky. */
const RIDGES = [
  { crest: 0.1, wave: 0.07, waves: 1.7, seed: 3.1, haze: 0.8, blade: 7, blades: 260000, flowers: 0 },
  { crest: 0.2, wave: 0.08, waves: 1.3, seed: 11.7, haze: 0.58, blade: 10, blades: 300000, flowers: 0 },
  { crest: 0.33, wave: 0.07, waves: 1.5, seed: 24.2, haze: 0.34, blade: 15, blades: 320000, flowers: 0 },
  { crest: 0.45, wave: 0.07, waves: 1.1, seed: 37.9, haze: 0.14, blade: 24, blades: 300000, flowers: 0.0006 },
  { crest: 0.6, wave: 0.06, waves: 0.9, seed: 52.4, haze: 0, blade: 42, blades: 240000, flowers: 0.0011 },
];

const SHADER = `
uniform float crest, wave, waves, seed, haze, blade, total, flowers; uniform vec2 size;
// Whole-number scramble: the usual sin() trick clumps over hundreds of thousands of blades.
float pick(uint n) { n = n * 747796405u + 2891336453u; n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u; return float((n >> 22u) ^ n) / 4294967295.0; }
float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
float ridge(float u) { return crest + wave * (2.0 * noise(vec2(u * waves * 2.0 + seed, seed)) - 1.0) + wave * 0.25 * (noise(vec2(u * waves * 6.0, seed + 9.0)) - 0.5); }
// Folds in the ground. t is 0 on the ridge line and 1 at the bottom of the picture.
float fold(vec2 g) { return noise(vec2(g.x * 3.2 + g.y * 1.4 + seed, g.y * 3.4 - seed)) + 0.4 * noise(vec2(g.x * 8.0 + seed, g.y * 7.0)); }
vec2 place(vec2 g) { float top = ridge(g.x); return vec2(g.x, top + (1.04 - top) * g.y - 0.075 * fold(g) * smoothstep(0.0, 0.3, g.y)); }
// Low sun from the upper right: slopes that face it glow, the others fall into shade.
float sun(vec2 g) {
  float slope = (fold(g) - fold(g + vec2(0.03, -0.035))) * 2.6 + (ridge(g.x + 0.03) - ridge(g.x)) * -5.0;
  return clamp(0.5 - slope + 0.3 * (1.0 - smoothstep(0.0, 0.16, g.y)) - 0.3 * g.y, 0.0, 1.0);
}
const vec3 green = vec3(0.106, 0.541, 0.353), teal = vec3(0.055, 0.361, 0.388), dark = vec3(0.039, 0.275, 0.298), cream = vec3(1.0, 0.973, 0.941), coral = vec3(1.0, 0.42, 0.29);
vec3 ground(float light, float patchy) {
  vec3 c = mix(mix(dark, teal, 0.4), green, smoothstep(0.05, 0.55, light));
  c = mix(c, mix(green, cream, 0.42), smoothstep(0.5, 1.0, light));
  return mix(c, green, 0.25 * patchy);
}
vec3 air(vec3 c) { return mix(c, cream, haze); }
`;

const GROUND_VS = `#version 300 es
precision highp float; ${SHADER} out vec2 g;
void main() { int cell = gl_VertexID / 6; int k = gl_VertexID % 6;
  vec2 corner = vec2(k == 1 || k == 2 || k == 4 ? 1 : 0, k == 2 || k == 4 || k == 5 ? 1 : 0);
  g = (vec2(cell % 300, cell / 300) + corner) / vec2(300.0, 100.0);
  vec2 p = place(g); if (g.y > 0.995) p.y = 1.1; gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0, 1); }`;
const GROUND_FS = `#version 300 es
precision highp float; ${SHADER} in vec2 g; out vec4 o;
void main() { o = vec4(air(ground(sun(g), 0.0) * 0.82), 1); }`;
const BLADE_VS = `#version 300 es
precision highp float; ${SHADER} out vec3 tint;
void main() {
  float id = float(gl_InstanceID), a = pick(uint(gl_InstanceID) * 3u), b = pick(uint(gl_InstanceID) * 3u + 1u), c = pick(uint(gl_InstanceID) * 3u + 2u);
  vec2 g = vec2(a * 1.04 - 0.02, pow(id / total, 1.25));
  float near = mix(0.55, 1.7, g.y), up = float(gl_VertexID / 2) / 2.0, side = gl_VertexID == 4 ? 0.0 : float(gl_VertexID % 2) * 2.0 - 1.0;
  float gust = noise(vec2(g.x * 9.0 - g.y * 4.0, g.y * 9.0 + seed));
  float tall = blade * near * mix(0.55, 1.25, b) * mix(0.75, 1.2, gust);
  bool flower = c < flowers && g.y > 0.03;
  vec2 px = place(g) * size;
  if (flower) { float r = blade * near * 0.1; float turn = float(gl_VertexID) * 2.4;
    vec2 ring[5] = vec2[5](vec2(-1, 0), vec2(-.3, 1), vec2(-.3, -1), vec2(1, .55), vec2(1, -.55));
    px += vec2(0, -tall * 0.95) + ring[gl_VertexID] * r;
  } else {
    float lean = (gust - 0.35) * 0.9 + (c - 0.5) * 0.7;
    px += vec2(side * max(0.55, blade * near * 0.035) * (1.0 - up * 0.65) + lean * tall * up * up, -tall * up * (1.0 - 0.18 * abs(lean) * up));
  }
  float light = sun(g);
  vec3 col = ground(clamp(light + (b - 0.5) * 0.28 + (gust - 0.5) * 0.3, 0.0, 1.0), c) * mix(0.72, 1.12, up);
  if (flower) col = b < 0.35 ? coral : cream;
  tint = air(col);
  gl_Position = vec4(px.x / size.x * 2.0 - 1.0, 1.0 - px.y / size.y * 2.0, 0, 1); }`;
const BLADE_FS = `#version 300 es
precision highp float; in vec3 tint; out vec4 o; void main() { o = vec4(tint, 1); }`;

/** Runs inside the page. Draws one ridge at double size, shrinks it, and returns it as WebP. */
function paint({ ridge, width, height, shaders }) {
  const big = Object.assign(document.createElement("canvas"), { width: width * 2, height: height * 2 });
  const gl = big.getContext("webgl2", { preserveDrawingBuffer: true, antialias: true });
  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    gl.useProgram(p);
    const values = { ...ridge, blade: ridge.blade * 2, total: ridge.blades };
    for (const [name, value] of Object.entries(values)) gl.uniform1f(gl.getUniformLocation(p, name), value);
    gl.uniform2f(gl.getUniformLocation(p, "size"), big.width, big.height);
  };
  gl.bindVertexArray(gl.createVertexArray());
  gl.viewport(0, 0, big.width, big.height);
  program(shaders[0], shaders[1]);
  gl.drawArrays(gl.TRIANGLES, 0, 300 * 100 * 6);
  program(shaders[2], shaders[3]);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 5, ridge.blades);
  if (gl.getError()) throw new Error("WebGL error");
  const small = Object.assign(document.createElement("canvas"), { width, height });
  const ctx = small.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(big, 0, 0, width, height);
  return small.toDataURL("image/webp", 0.74);
}

async function main() {
  const puppeteer = require(path.join(execSync("npm root -g").toString().trim(), "puppeteer"));
  const args = ["--use-angle=vulkan", "--enable-features=Vulkan", "--disable-vulkan-surface", "--ignore-gpu-blocklist"];
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args });
  try {
    const page = await browser.newPage();
    fs.mkdirSync(OUT, { recursive: true });
    for (const [i, ridge] of RIDGES.entries()) {
      const url = await page.evaluate(paint, { ridge, width: WIDTH, height: HEIGHT, shaders: [GROUND_VS, GROUND_FS, BLADE_VS, BLADE_FS] });
      const file = path.join(OUT, `${i}.webp`);
      fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      console.log(file, Math.round(fs.statSync(file).size / 1024) + " KB");
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
