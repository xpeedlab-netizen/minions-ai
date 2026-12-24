import * as THREE from "three";
import { C, block, clamp, mix, paint, pop, smooth, solid } from "./kit";
import { CROSS, LETTER, TICK, agent, badge, handset, house, parcel, person, sack, shop, show, sign } from "./props";

/** Moves one little story. `p` runs 0 to 1: the problem plays out, then the agent fixes it at 0.5. */
export type Story = { group: THREE.Group; update: (p: number, seconds: number) => void };
type Make = (font: string) => Story;

const coral = new THREE.Color(C.coral);
const teal = new THREE.Color(C.teal);
const AGENT_AT = 0.47;

/** The parcel goes out, gets refused and comes home. After a call, it goes out once and stays. */
const parcelTrip: Make = () => {
  const group = new THREE.Group();
  const from = shop();
  const to = house();
  from.position.x = -2.15;
  to.position.x = 2.15;
  const box = parcel();
  const no = badge(C.coral, CROSS(), 0.34);
  const yes = badge(C.teal, TICK(), 0.38);
  no.position.set(2.15, 2.5, 0.5);
  yes.position.copy(no.position);
  const helper = agent();
  helper.group.position.set(0, 1.75, -0.35);
  for (let i = 0; i < 9; i++) group.add(solid(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20), paint(C.white, 0.8), [-1.2 + i * 0.3, 0.016, 1.25]));
  group.add(from, to, box, no, yes, helper.group);
  return {
    group,
    update(p, seconds) {
      const out = smooth(0.02, 0.2, p) - smooth(0.28, 0.44, p) + smooth(0.6, 0.82, p);
      const hops = Math.abs(Math.sin(out * Math.PI * 4));
      box.position.set(mix(-2.15, 2.15, out), hops * 0.42, 1.25);
      box.rotation.set(0, out * Math.PI * 0.5, Math.sin(out * Math.PI * 8) * 0.07);
      show(no, 0.2, p);
      if (p > 0.42) no.scale.multiplyScalar(1 - smooth(0.42, 0.47, p) + 0.0001);
      show(yes, 0.82, p);
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

/** The wait fills the clock, then a call cuts it to a short slice. */
const waitClock = (waiting: () => THREE.Group): Make => () => {
  const group = new THREE.Group();
  const clock = new THREE.Group();
  const rim = solid(new THREE.CylinderGeometry(1.42, 1.42, 0.34, 96), paint(C.ink, 0.28, 0.3));
  const face = solid(new THREE.CylinderGeometry(1.26, 1.26, 0.36, 96), paint(C.white, 0.5));
  rim.rotation.x = face.rotation.x = Math.PI / 2;
  clock.add(rim, face);
  const slice = new THREE.MeshStandardMaterial({ color: C.coral, roughness: 0.45, side: THREE.DoubleSide });
  const wedge = new THREE.Mesh(new THREE.BufferGeometry(), slice);
  wedge.position.z = 0.19;
  const hands = [solid(block(0.075, 0.98, 0.05, 0.03), paint(C.ink, 0.4), [0, 0.44, 0]), solid(block(0.1, 0.66, 0.05, 0.03), paint(C.ink, 0.4), [0, 0.28, 0])].map((hand, i) => {
    const pivot = new THREE.Group();
    pivot.position.z = 0.235 + i * 0.05;
    pivot.add(hand);
    clock.add(pivot);
    return pivot;
  });
  for (let i = 0; i < 12; i++) {
    const mark = solid(block(0.05, i % 3 ? 0.11 : 0.2, 0.03, 0.02), paint(C.ink, 0.5));
    const a = (i * Math.PI) / 6;
    mark.position.set(Math.sin(a) * 1.1, Math.cos(a) * 1.1, 0.19);
    mark.rotation.z = -a;
    clock.add(mark);
  }
  clock.add(wedge, solid(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 32).rotateX(Math.PI / 2), paint(C.coral, 0.4), [0, 0, 0.14]));
  clock.position.set(0.35, 1.44, -0.3);
  const waits = waiting();
  waits.position.set(-1.75, 0, 0.75);
  const helper = agent(0.62);
  helper.group.position.set(1.95, 0.78, 0.7);
  group.add(clock, waits, helper.group);
  let drawn = -1;
  return {
    group,
    update(p, seconds) {
      const turn = mix(mix(0.02, 0.92, smooth(0.02, 0.44, p)), 0.1, smooth(0.52, 0.68, p));
      if (Math.abs(turn - drawn) > 0.0005) {
        drawn = turn;
        wedge.geometry.dispose();
        wedge.geometry = new THREE.CircleGeometry(1.0, 64, Math.PI / 2 - turn * Math.PI * 2, turn * Math.PI * 2);
      }
      slice.color.copy(coral).lerp(teal, smooth(0.52, 0.64, p));
      hands[0].rotation.z = -turn * Math.PI * 2;
      hands[1].rotation.z = -0.5 - turn * 1.4;
      waits.rotation.y = Math.sin(seconds * 1.4) * 0.16 * (1 - smooth(0.5, 0.6, p));
      waits.position.y = Math.abs(Math.sin(smooth(0.62, 0.82, p) * Math.PI * 2)) * 0.4;
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

export function speech(front: THREE.Mesh, back: THREE.Mesh, colour: string) {
  const bubble = new THREE.Group();
  const skin = paint(colour, 0.4);
  bubble.add(solid(block(0.98, 0.76, 0.24, 0.2), skin));
  const tail = solid(new THREE.ConeGeometry(0.14, 0.3, 4), skin, [-0.22, -0.44, 0]);
  tail.rotation.z = Math.PI + 0.3;
  front.position.z = 0.126;
  back.position.z = -0.126;
  back.rotation.y = Math.PI;
  bubble.add(tail, front, back);
  return { bubble, skin };
}

/** The same questions pile up. One by one they turn round, answered. */
const sameQuestions: Make = (font) => {
  const group = new THREE.Group();
  const marks = ["৳", "?", "…"];
  const bubbles = Array.from({ length: 9 }, (_, i) => {
    const { bubble, skin } = speech(sign(LETTER(marks[(i * 2) % 3], C.white, font), 0.62), sign(TICK(), 0.6), C.coral);
    bubble.position.set(((i % 3) - 1) * 1.32 + (i % 2 ? 0.1 : -0.1), 0.66 + Math.floor(i / 3) * 1.04, (i % 2) * 0.55 - 0.2);
    group.add(bubble);
    return { bubble, skin, y: bubble.position.y };
  });
  const helper = agent(0.6);
  helper.group.position.set(2.3, 0.75, 1.0);
  group.add(helper.group);
  return {
    group,
    update(p, seconds) {
      bubbles.forEach(({ bubble, skin, y }, i) => {
        const answered = smooth(0.52 + i * 0.035, 0.62 + i * 0.035, p);
        bubble.scale.setScalar(pop(0.02 + i * 0.04, p));
        bubble.visible = p > 0.02 + i * 0.04;
        bubble.rotation.set(Math.sin(seconds + i) * 0.05, answered * Math.PI + Math.sin(seconds * 0.8 + i * 2) * 0.1, 0);
        bubble.position.y = y + Math.sin(seconds * 1.1 + i * 1.3) * 0.05;
        skin.color.copy(coral).lerp(teal, answered);
      });
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

/** Each dealer's stack of sacks runs down. A call before it's gone fills it again. */
const stockLevels: Make = () => {
  const group = new THREE.Group();
  // Copies of one sack share its shapes and materials.
  const bag = sack();
  const stacks = [0, 1, 2, 3].map((s) => {
    const x = (s - 1.5) * 1.18;
    group.add(solid(block(1.02, 0.12, 0.76, 0.03), paint("#c79a68", 0.85), [x, 0.06, 0]));
    const flag = badge(C.coral, LETTER("!", C.white, "sans-serif"), 0.24);
    flag.position.set(x, 0.95, 0);
    group.add(flag);
    const sacks = [0, 1, 2, 3, 4, 5].map((n) => {
      const one = bag.clone();
      one.position.set(x + (n % 2 ? 0.03 : -0.03), 0.12 + n * 0.3, 0);
      one.rotation.y = (n % 2 ? 1 : -1) * 0.05;
      group.add(one);
      return one;
    });
    return { sacks, flag };
  });
  const helper = agent(0.62);
  helper.group.position.set(0, 2.75, -0.2);
  group.add(helper.group);
  return {
    group,
    update(p, seconds) {
      stacks.forEach(({ sacks, flag }, s) => {
        const back = 0.54 + s * 0.06;
        sacks.forEach((one, n) => {
          const goes = 0.04 + (5 - n) * 0.055 + s * 0.02;
          const gone = n ? smooth(goes, goes + 0.07, p) : 0;
          const lands = back + n * 0.03;
          const fall = clamp((p - lands) / 0.07);
          const inAir = n > 0 && p > lands;
          one.position.y = 0.12 + n * 0.3 + (inAir ? (1 - fall * fall) * 1.9 : 0);
          const full = n === 0 ? 1 : inAir ? Math.min(1, fall * 3) : 1 - gone;
          one.visible = full > 0.001;
          one.scale.setScalar(Math.max(0.0001, full));
        });
        flag.scale.setScalar(Math.max(0.0001, pop(0.36 + s * 0.02, p) * (1 - smooth(back - 0.05, back, p))));
        flag.rotation.y = Math.sin(seconds * 3 + s) * 0.3;
      });
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

/** Cards nobody gets round to. The agent works along all of them. */
const callList: Make = () => {
  const group = new THREE.Group();
  const cards = Array.from({ length: 5 }, (_, i) => {
    const card = new THREE.Group();
    card.add(solid(block(3.5, 0.52, 0.16, 0.1), paint(C.white, 0.5)));
    card.add(solid(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 40).rotateX(Math.PI / 2), paint(C.ink, 0.4), [-1.42, 0, 0.08]));
    card.add(solid(block(1.3 + ((i * 47) % 70) / 100, 0.11, 0.03, 0.05), paint(C.sand, 0.7), [-0.35, 0, 0.085]));
    const wait = badge(C.coral, LETTER("…", C.white, "sans-serif"), 0.2);
    const done = badge(C.teal, TICK(), 0.22);
    wait.position.set(1.42, 0, 0.1);
    done.position.set(1.42, 0, 0.12);
    card.add(wait, done);
    card.position.set(0, 2.75 - i * 0.6, -i * 0.02);
    group.add(card);
    return { card, wait, done };
  });
  const helper = agent(0.6);
  group.add(helper.group);
  return {
    group,
    update(p, seconds) {
      cards.forEach(({ card, wait, done }, i) => {
        const here = smooth(i * 0.03, 0.12 + i * 0.03, p);
        const at = 0.54 + i * 0.075;
        card.rotation.set(-0.12, mix(0.9, -0.1, here), 0);
        card.scale.setScalar(Math.max(0.0001, here));
        wait.scale.setScalar(Math.max(0.0001, pop(0.16 + i * 0.05, p) * (1 - smooth(at - 0.04, at, p))));
        show(done, at, p);
        card.position.z = Math.sin(smooth(at - 0.05, at + 0.07, p) * Math.PI) * 0.35;
      });
      const along = clamp((p - 0.52) / 0.3);
      helper.group.position.set(2.35, mix(2.75, 0.45, along), 0.55);
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

/** Everyone rings at once and one person can take one call. The agent takes them all. */
const busyLine = (count: number): Make => () => {
  const group = new THREE.Group();
  const phones = Array.from({ length: count }, (_, i) => {
    const { group: phone, lit } = handset();
    const a = ((i - (count - 1) / 2) / count) * 2.5;
    const reach = count > 5 ? 2.5 : 2.2;
    phone.position.set(Math.sin(a) * reach, 0, 0.95 - Math.cos(a) * 0.5 - (count > 5 && i % 2 ? 0.75 : 0));
    phone.scale.setScalar(count > 5 ? 0.86 : 1.05);
    group.add(phone);
    return { phone, lit, free: Math.floor(count / 2) === i };
  });
  const worker = person(C.ink, 1.35);
  worker.position.set(0, 0, -1.25);
  const helper = agent(0.8);
  helper.group.position.set(0, 3.0, -1.0);
  group.add(worker, helper.group);
  return {
    group,
    update(p, seconds) {
      phones.forEach(({ phone, lit, free }, i) => {
        const ringing = smooth(0.02 + i * 0.03, 0.08 + i * 0.03, p);
        const drops = free ? 0 : smooth(0.24 + i * 0.03, 0.34 + i * 0.03, p);
        const back = smooth(0.54 + i * 0.04, 0.66 + i * 0.04, p);
        const answered = free ? smooth(0.12, 0.18, p) : back;
        phone.rotation.x = -drops * (1 - back) * 1.45;
        phone.rotation.z = Math.sin(seconds * 34) * 0.06 * ringing * (1 - answered) * (1 - drops) * (Math.sin(seconds * 3 + i) > -0.2 ? 1 : 0);
        lit.color.copy(coral).lerp(teal, answered);
        lit.emissive.copy(lit.color);
        lit.emissiveIntensity = mix(0.5, 0.05, drops * (1 - back)) * (0.4 + ringing * 0.6);
      });
      worker.rotation.y = Math.sin(seconds * 2.4) * 0.5 * (1 - smooth(0.48, 0.56, p));
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

const NO_SHOWS = [2, 6, 9, 12, 15, 17];

/** A day of appointments. The no-shows sink out of it, then come back after a reminder. */
const appointments: Make = () => {
  const group = new THREE.Group();
  const board = new THREE.Group();
  board.add(solid(block(4.1, 3.0, 0.2, 0.16), paint(C.white, 0.5)));
  board.add(solid(block(4.1, 0.5, 0.24, 0.12), paint(C.ink, 0.4), [0, 1.27, 0]));
  for (const x of [-1.2, 1.2]) board.add(solid(new THREE.CapsuleGeometry(0.06, 0.26, 6, 16), paint(C.coral, 0.4), [x, 1.54, 0.02]));
  const tiles = Array.from({ length: 18 }, (_, i) => {
    const skin = paint(C.teal, 0.4);
    const tile = solid(block(0.52, 0.56, 0.16, 0.09), skin, [((i % 6) - 2.5) * 0.63, 0.62 - Math.floor(i / 6) * 0.7, 0.16]);
    board.add(tile);
    return { tile, skin, missing: NO_SHOWS.indexOf(i) };
  });
  board.position.y = 1.55;
  board.rotation.x = -0.1;
  const helper = agent(0.62);
  helper.group.position.set(2.3, 0.72, 0.95);
  group.add(board, helper.group);
  return {
    group,
    update(p, seconds) {
      tiles.forEach(({ tile, skin, missing }) => {
        if (missing < 0) return;
        const out = smooth(0.08 + missing * 0.045, 0.18 + missing * 0.045, p);
        const back = smooth(0.54 + missing * 0.05, 0.64 + missing * 0.05, p);
        const gone = out * (1 - back);
        skin.color.copy(teal).lerp(coral, gone);
        tile.position.z = 0.16 - gone * 0.12 + Math.sin(back * Math.PI) * 0.4;
        tile.scale.setScalar(1 - gone * 0.45);
        tile.rotation.y = back * Math.PI * 2;
      });
      show(helper.group, AGENT_AT, p);
      helper.beat(seconds);
    },
  };
};

/** One story per problem, in the same order as `pains.groups[].rows`. */
export const STORIES: Record<string, Make[]> = {
  shops: [parcelTrip, waitClock(() => parcel(1.05)), sameQuestions],
  dealers: [stockLevels, callList, busyLine(5)],
  clinics: [busyLine(3), appointments, callList],
  services: [waitClock(() => person(C.teal, 1.25)), callList, busyLine(7)],
};
