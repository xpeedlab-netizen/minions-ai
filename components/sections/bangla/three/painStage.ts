import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { C, clamp, mix, run, smooth, studio } from "./kit";
import { STORIES } from "./painScenes";

/** Space between two sets. Closer on a phone, so one arrives as the other leaves. */
const APART = { wide: 11, phone: 7.4 };

/** 0 to `count` across the section, as the story on show and how far through it we are. */
export const storyAt = (p: number, count: number, i: number) => clamp(p * count - i);

export function lights(scene: THREE.Scene) {
  const sun = new THREE.DirectionalLight("#fff3e4", 2.1);
  sun.position.set(-3.5, 8, 6);
  sun.castShadow = true;
  // Blurring this map every frame is the scene's biggest cost, so it stays small.
  sun.shadow.mapSize.set(512, 512);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5.5, bottom: -3, near: 1, far: 20 });
  sun.shadow.radius = 4.5;
  sun.shadow.blurSamples = 9;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 24), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(sun, sun.target, floor);
  return sun;
}

export const daylight = (renderer: THREE.WebGLRenderer) =>
  studio(renderer, "#d9cfc3", [
    { at: [-6, 5, 5], size: [5, 5], power: 4 },
    { at: [6, 4, 2], size: [3, 7], power: 2.5 },
    { at: [0, 8, 0], size: [9, 9], power: 2.2 },
  ]);

/** Three little sets side by side. The camera glides from one to the next as you scroll. */
export async function mountPains(canvas: HTMLCanvasElement, progress: MotionValue<number>, id: string) {
  const font = getComputedStyle(canvas).fontFamily;
  await document.fonts.load(`700 40px ${font}`, "৳").catch(() => undefined);
  return run(canvas, 24, ({ renderer, scene, camera }) => {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    scene.environment = daylight(renderer);
    scene.environmentIntensity = 0.85;
    const sun = lights(scene);
    const stories = STORIES[id].map((make) => {
      const story = make(font);
      scene.add(story.group);
      return story;
    });
    const last = stories.length - 1;

    return ({ seconds, width, height }) => {
      const p = progress.get();
      const at = p * stories.length;
      const wide = width >= 1024;
      // Rest on each set, then glide across the seam between two.
      const where = clamp(stories.slice(1).reduce((sum, _, i) => sum + smooth(i + 0.88, i + 1.06, at), 0), 0, last);
      const local = clamp(at - Math.round(where));
      const swing = mix(wide ? 0.42 : 0.24, -0.12, smooth(0, 1, local));
      const back = wide ? Math.max(15.5, 27 / (width / height)) : Math.max(15, 15.8 / (width / height) + 1);
      const apart = wide ? APART.wide : APART.phone;
      const x = where * apart;
      camera.position.set(x + Math.sin(swing) * back, wide ? 3.7 : 4.2, Math.cos(swing) * back);
      camera.lookAt(x, 1.3, 0);
      // Leaves room for the words: beside the set on a wide screen, below it on a phone.
      camera.setViewOffset(width, height, wide ? -width * 0.215 : 0, wide ? 0 : height * 0.07, width, height);
      sun.position.x = x - 3.5;
      sun.target.position.x = x;
      stories.forEach((story, i) => {
        story.group.position.x = i * apart;
        story.group.visible = Math.abs(i - where) < 0.99;
        if (story.group.visible) story.update(clamp((storyAt(p, stories.length, i) - 0.04) / 0.86), seconds);
      });
    };
  });
}
