import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { proof, type Lang } from "@/lib/data/bangla-copy";
import type { Pause } from "../loadQueue";
import { C, mix, run, smooth, studio, track } from "./kit";
import { makeLights, numberPlaces } from "./lights";
import { makePhone } from "./phone";
import { makeScreen } from "./screen";
import { makeVoiceBall } from "./voiceBall";
import { PRIYA_TALK } from "../talkSound";

/** The hero's running order, shared by the 3D scene and the text over it. */
export const BEATS = { gather: [0.05, 0.27], answer: [0.17, 0.23], talk: [0.26, 0.64], count: [0.67, 0.86] } as const;

/* The phone lies back, stands up into the call, turns slowly while it talks, then sinks away. */
const pose = {
  rx: track([[0, -0.98], [0.12, -0.55], [0.26, -0.04], [0.64, 0.05], [0.8, 0.7]]),
  ry: track([[0, -0.32], [0.14, -0.62], [0.27, -0.34], [0.46, 0.12], [0.64, 0.36], [0.8, 1.5]]),
  rz: track([[0, 0.36], [0.14, 0.14], [0.27, 0.02], [0.8, -0.3]]),
  y: track([[0, -1.85], [0.13, -0.5], [0.26, 0], [0.63, 0], [0.8, -5.4]]),
  z: track([[0, 1.3], [0.13, 0.6], [0.26, 0], [0.63, 0], [0.8, -2]]),
};

/** Size of a light in the number, in world units, as a share of the space between two. */
const DOT = 150;

/** Soft light behind the phone. The grain hides the steps a smooth dark fade would show. */
function glow() {
  const uniforms = { uColour: { value: new THREE.Color(C.teal) }, uPower: { value: 1 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 uColour; uniform float uPower; varying vec2 vAt;
      void main() {
        float d = max(0.0, 1.0 - length(vAt));
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor = vec4(uColour, d * d * uPower + (grain - 0.5) / 45.0 * smoothstep(0.0, 0.15, d));
        #include <colorspace_fragment>
      }`,
  });
  const light = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  light.position.z = -4;
  light.renderOrder = -1;
  return { light, uniforms };
}

/** Many ringing calls become one voice, then the count of every call made. */
export async function mountHero(canvas: HTMLCanvasElement, progress: MotionValue<number>, lang: Lang, pause: Pause) {
  const font = getComputedStyle(canvas).fontFamily;
  // The canvas can only use weights that have already loaded.
  await Promise.all(["500", "600", "700"].map((w) => document.fonts.load(`${w} 40px ${font}`, "এআই ২,১০০+"))).catch(() => undefined);
  const pointer = { x: 0, y: 0 };
  const follow = (e: PointerEvent) => {
    // A finger may pull the ball about, but not the sample-call phone.
    if (e.pointerType !== "mouse" && !PRIYA_TALK) return;
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener("pointermove", follow, { passive: true });

  const stop = await run(canvas, 26, pause, async ({ renderer, scene, camera }) => {
    scene.environment = studio(renderer, "#33474c", [
      { at: [-7, 3, 3], size: [2.6, 11], power: 14 },
      { at: [7, 1, 1], size: [2, 11], power: 12, colour: C.tealLight },
      { at: [0, 8, 2], size: [9, 2.5], power: 6 },
      { at: [3, -6, 5], size: [6, 2], power: 3, colour: C.coral },
    ]);
    await pause();
    const screen = makeScreen(font, lang, !PRIYA_TALK);
    await pause();
    const phone = makePhone(screen.material);
    await pause();
    const { points, uniforms: u, gap } = makeLights(numberPlaces(proof.number[lang], font));
    const halo = glow();
    scene.add(halo.light, phone, points);
    const ball = PRIYA_TALK ? makeVoiceBall() : null;
    if (ball) phone.add(ball.mesh);
    for (const texture of screen.textures) {
      await pause();
      renderer.initTexture(texture);
    }
    const lean = { x: 0, y: 0 };

    return ({ seconds, delta, width, height }) => {
      const p = progress.get();
      const tall = width / height < 0.8;
      const ease = 1 - Math.exp(-delta * 3.5);
      lean.x += (pointer.x - lean.x) * ease;
      lean.y += (pointer.y - lean.y) * ease;
      camera.position.set(lean.x * 0.9, -lean.y * 0.5, tall ? 14.5 : 11.2);
      camera.lookAt(0, 0, 0);

      const count = smooth(BEATS.count[0], BEATS.count[1], p);
      const talk = (p - BEATS.talk[0]) / (BEATS.talk[1] - BEATS.talk[0]);
      const breathe = Math.sin(seconds * 0.9) * 0.035;
      phone.visible = p < 0.8;
      phone.rotation.set(pose.rx(p) + lean.y * 0.16, pose.ry(p) + lean.x * 0.3, pose.rz(p));
      phone.position.set(0, pose.y(p) + breathe + mix(tall ? -1.3 : -0.25, tall ? 0.3 : 0, smooth(0.1, 0.26, p)), pose.z(p));
      phone.scale.setScalar(tall ? mix(1, 0.75, smooth(0.1, 0.26, p)) : mix(1.12, 1.16, smooth(0, 0.26, p)));
      screen.update(smooth(BEATS.answer[0], BEATS.answer[1], p), Math.min(1, Math.max(0, talk)), seconds % 3600);

      if (ball) {
        const here = smooth(0.2, 0.27, p);
        ball.mesh.visible = here > 0;
        ball.mesh.scale.setScalar(Math.max(0.001, here));
        ball.mesh.position.set(0, -0.12, mix(0.1, 0.62, here));
        if (here > 0) ball.update(seconds % 3600, delta, lean);
        // It buzzes in the hand while it rings.
        phone.rotation.z += Math.sin(seconds * 70) * 0.014 * ball.ring();
      }

      const span = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
      u.uTime.value = seconds % 3600;
      u.uGather.value = Math.min(1, Math.max(0, (p - BEATS.gather[0]) / (BEATS.gather[1] - BEATS.gather[0])));
      u.uForm.value = count > 0 ? (p - BEATS.count[0]) / (BEATS.count[1] - BEATS.count[0]) : 0;
      u.uTalk.value = smooth(0, 0.08, talk) * (1 - smooth(0.92, 1, talk)) * (ball ? 0.25 + ball.loud() * 1.6 : 1);
      u.uFit.value = Math.min(span * 0.44, 3.7);
      u.uDot.value = (gap * u.uFit.value * DOT);
      u.uTall.value = tall ? 0.72 : 1;
      u.uScale.value = (renderer.domElement.height / 900) * 13;
      points.position.y = mix(tall ? 0.6 : 0, 0.55, count);
      halo.light.scale.setScalar(mix(9, 13, count));
      halo.uniforms.uPower.value = mix(0.95, 0.6, count);
      halo.light.position.y = mix(-1.2, 0.3, smooth(0, 0.26, p));
    };
  });
  return () => {
    window.removeEventListener("pointermove", follow);
    stop();
  };
}
