import * as THREE from "three";
import { C, block, paint, pop, smooth, solid } from "./kit";
import { speech } from "./painScenes";
import { HANDSET, LETTER, TICK, badge, parcel, sign } from "./props";

/** One job as a thing about 1.2 units tall, centred on 0. `t` runs 0 to 1 as it does its job. */
export type Thing = { group: THREE.Group; act: (t: number, seconds: number) => void };

const grow = (o: THREE.Object3D, at: number, t: number) => o.scale.setScalar(pop(at, t, 0.25));

/** A shopping bag; the order is ticked off. */
function bag(): Thing {
  const group = new THREE.Group();
  group.add(solid(block(1, 1.02, 0.46, 0.07), paint(C.coral, 0.5), [0, -0.14, 0]));
  for (const z of [-0.14, 0.14]) group.add(solid(new THREE.TorusGeometry(0.23, 0.035, 12, 40, Math.PI), paint(C.cream, 0.5), [0, 0.36, z]));
  const yes = badge(C.teal, TICK(), 0.27);
  yes.position.set(0, -0.14, 0.29);
  group.add(yes);
  return { group, act: (t) => grow(yes, 0.35, t) };
}

/** A parcel, confirmed before it leaves. */
function delivery(): Thing {
  const group = new THREE.Group();
  const box = parcel(1.12);
  box.position.y = -0.46;
  const yes = badge(C.teal, TICK(), 0.3);
  yes.position.set(0.46, 0.42, 0.62);
  group.add(box, yes);
  return { group, act: (t) => grow(yes, 0.35, t) };
}

/** Taka notes with a bell that rings. */
function dues(font: string): Thing {
  const group = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const note = solid(block(1.4, 0.74, 0.05, 0.05), paint(i === 2 ? C.tealLight : C.teal, 0.55), [0, -0.12 + i * 0.05, (i - 2) * 0.13]);
    note.rotation.z = (2 - i) * 0.11;
    group.add(note);
  }
  const seal = solid(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 48).rotateX(Math.PI / 2), paint(C.cream, 0.6), [0, -0.02, 0.03]);
  const taka = sign(LETTER("৳", C.teal, font), 0.44);
  taka.position.set(0, -0.02, 0.052);
  const bell = new THREE.Group();
  const outline = [[0, 0], [0.09, -0.02], [0.16, -0.1], [0.19, -0.26], [0.28, -0.38], [0.28, -0.42], [0, -0.42]].map(([x, y]) => new THREE.Vector2(x, y));
  const brass = paint(C.coral, 0.32, 0.1);
  brass.side = THREE.DoubleSide;
  bell.add(solid(new THREE.LatheGeometry(outline, 40), brass), solid(new THREE.SphereGeometry(0.075, 20, 14), paint(C.cream, 0.4), [0, -0.46, 0]));
  bell.position.set(0.6, 0.68, 0.16);
  group.add(seal, taka, bell);
  return {
    group,
    act(t, seconds) {
      grow(bell, 0.25, t);
      bell.rotation.z = Math.sin(seconds * 11) * 0.28 * Math.max(0, Math.sin(seconds * 1.9));
    },
  };
}

/** A calendar; one day gets filled in. */
function booking(): Thing {
  const group = new THREE.Group();
  group.add(solid(block(1.3, 1.16, 0.16, 0.1), paint(C.cream, 0.55)));
  group.add(solid(block(1.3, 0.28, 0.19, 0.08), paint(C.coral, 0.45), [0, 0.45, 0]));
  for (const x of [-0.36, 0.36]) group.add(solid(new THREE.CapsuleGeometry(0.035, 0.14, 6, 12), paint(C.teal, 0.4), [x, 0.6, 0.03]));
  for (let i = 0; i < 12; i++) if (i !== 6) group.add(solid(block(0.2, 0.17, 0.05, 0.03), paint("#c9bfb1", 0.7), [((i % 4) - 1.5) * 0.28, 0.14 - Math.floor(i / 4) * 0.25, 0.08]));
  const day = badge(C.teal, TICK(), 0.2);
  day.position.set(0.14, -0.11, 0.17);
  group.add(day);
  return { group, act: (t) => grow(day, 0.35, t) };
}

/** A question that turns round into its answer. */
function question(font: string): Thing {
  const { bubble, skin } = speech(sign(LETTER("?", C.white, font), 0.66), sign(TICK(), 0.62), C.coral);
  bubble.scale.setScalar(1.25);
  bubble.position.y = 0.12;
  const group = new THREE.Group().add(bubble);
  return {
    group,
    act(t) {
      const answered = smooth(0.3, 0.65, t);
      bubble.rotation.y = answered * Math.PI;
      // Edge-on, nobody sees the colour change.
      skin.color.set(answered < 0.5 ? C.coral : C.teal);
    },
  };
}

/** A call that comes round again. */
function followUp(): Thing {
  const group = new THREE.Group();
  const ring = new THREE.Group();
  const skin = paint(C.tealLight, 0.35);
  const arc = Math.PI * 1.62;
  const tip = solid(new THREE.ConeGeometry(0.15, 0.3, 28), skin, [Math.cos(arc + 0.16) * 0.58, Math.sin(arc + 0.16) * 0.58, 0]);
  tip.rotation.z = arc + 0.16;
  ring.add(solid(new THREE.TorusGeometry(0.58, 0.06, 16, 72, arc), skin), tip);
  group.add(badge(C.coral, HANDSET(C.white), 0.38), ring);
  return { group, act: (t, seconds) => (ring.rotation.z = smooth(0.1, 0.9, t) * Math.PI * 2 + seconds * 0.35) };
}

/** One thing per job, in the order of `jobs` in the copy file. */
export const makeThings = (font: string): Thing[] => [bag(), delivery(), dues(font), booking(), question(font), followUp()];
