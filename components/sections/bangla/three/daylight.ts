import * as THREE from "three";
import { C, studio } from "./kit";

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
