import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { daylight, lights } from "./daylight";
import { clamp, mix, run, smooth } from "./kit";
import { STORIES } from "./painScenes";

/** One card's scene: the space kept for it, which story, and how far through it is (0 to 1). */
export type StoryCard = { space: HTMLElement; group: string; row: number; p: MotionValue<number> };

/** Space between two sets, so no card catches a glimpse of its neighbour. */
const APART = 14;
const TAN = Math.tan((12 * Math.PI) / 180);

/** One sun and one shadow picture for the whole row, instead of one for every card. */
function sunFor(scene: THREE.Scene, count: number) {
  const sun = lights(scene);
  const middle = ((count - 1) * APART) / 2;
  sun.position.x = middle - 3.5;
  sun.target.position.x = middle;
  Object.assign(sun.shadow.camera, { left: -middle - 5, right: middle + 5 });
  sun.shadow.mapSize.set(512 * Math.min(4, count), 512);
}

function aim(camera: THREE.PerspectiveCamera, x: number, p: number, aspect: number) {
  const back = Math.max(2.35 / TAN, 3.35 / (TAN * aspect));
  const swing = mix(0.3, -0.1, smooth(0, 1, p));
  camera.aspect = aspect;
  camera.position.set(x + Math.sin(swing) * back, 1.5 + back * 0.17, Math.cos(swing) * back);
  camera.lookAt(x, 1.62, 0);
  camera.updateProjectionMatrix();
}

/**
 * Draws several little stories on one canvas that lies over all the cards, each in its card's
 * own space. Browsers only allow a few 3D canvases per page. Cards off screen are skipped.
 */
export async function mountStories(canvas: HTMLCanvasElement, cards: StoryCard[], still: boolean) {
  const font = getComputedStyle(canvas).fontFamily;
  await document.fonts.load(`700 40px ${font}`, "৳").catch(() => undefined);
  return run(canvas, 24, ({ renderer, scene, camera }) => {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.setScissorTest(true);
    scene.environment = daylight(renderer);
    scene.environmentIntensity = 0.85;
    sunFor(scene, cards.length);
    const stories = cards.map(({ group, row }, i) => {
      const story = STORIES[group][row](font);
      story.group.position.x = i * APART;
      scene.add(story.group);
      return story;
    });

    let shadows = false;
    return ({ seconds, height }) => {
      const page = canvas.getBoundingClientRect();
      const views = cards.map(({ space, p }, i) => {
        const at = space.getBoundingClientRect();
        const seen = at.bottom > 0 && at.top < window.innerHeight;
        stories[i].group.visible = seen;
        if (seen) stories[i].update(clamp(p.get()), still ? 0 : seconds);
        return { seen, left: at.left - page.left, bottom: height - (at.bottom - page.top), wide: at.width, high: at.height };
      });
      // Soft shadows cost the most, and nobody sees them trail by one frame.
      shadows = !shadows;
      renderer.shadowMap.needsUpdate = shadows;
      views.forEach(({ seen, left, bottom, wide, high }, i) => {
        if (!seen || !high) return;
        aim(camera, i * APART, clamp(cards[i].p.get()), wide / high);
        renderer.setViewport(left, bottom, wide, high);
        renderer.setScissor(left, bottom, wide, high);
        renderer.render(scene, camera);
      });
      return true;
    };
  });
}
