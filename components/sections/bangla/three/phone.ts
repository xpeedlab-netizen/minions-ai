import * as THREE from "three";
import { C, block, paint, roundedShape, solid } from "./kit";

export const PHONE = { w: 1.58, h: 3.32, d: 0.17, r: 0.27 };

/** A flat rounded panel whose picture fills it edge to edge. */
function panel(w: number, h: number, r: number, material: THREE.Material) {
  const geometry = new THREE.ShapeGeometry(roundedShape(w, h, r), 20);
  const at = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  return new THREE.Mesh(geometry, material);
}

function body() {
  const bevel = 0.045;
  const { w, h, d, r } = PHONE;
  const geometry = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -(d - bevel * 2) / 2);
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: "#8fa5a8", metalness: 1, roughness: 0.24 }));
}

/** The agent's phone: metal body, black glass front, and a live screen. */
export function makePhone(screen: THREE.Material) {
  const { w, h, d, r } = PHONE;
  const phone = new THREE.Group();
  phone.add(body());

  const front = panel(w - 0.05, h - 0.05, r - 0.025, new THREE.MeshBasicMaterial({ color: "#04090b" }));
  front.position.z = d / 2 + 0.002;
  const picture = panel(w - 0.13, h - 0.13, r - 0.065, screen);
  picture.position.z = d / 2 + 0.004;
  // Adds only the reflections of the studio lamps on top of the picture.
  const glass = panel(w - 0.05, h - 0.05, r - 0.025, new THREE.MeshStandardMaterial({ color: "#000000", roughness: 0.06, envMapIntensity: 0.3, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glass.position.z = d / 2 + 0.007;

  const back = panel(w - 0.05, h - 0.05, r - 0.025, paint(C.teal, 0.35, 0.3));
  back.rotation.y = Math.PI;
  back.position.z = -d / 2 - 0.002;
  const metal = new THREE.MeshStandardMaterial({ color: "#8fa5a8", metalness: 1, roughness: 0.3 });
  const keys = [
    solid(block(0.035, 0.42, 0.07, 0.015), metal, [w / 2 + 0.006, 0.55, 0]),
    solid(block(0.035, 0.27, 0.07, 0.015), metal, [-w / 2 - 0.006, 0.78, 0]),
    solid(block(0.035, 0.27, 0.07, 0.015), metal, [-w / 2 - 0.006, 0.42, 0]),
  ];
  phone.add(front, picture, glass, back, ...keys);
  return phone;
}
