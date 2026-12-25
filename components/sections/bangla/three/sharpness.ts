import { isBuilding } from "../loadQueue";
import { isResting } from "../scroll";

/**
 * How many pixels the 3D draws per screen pixel. One answer for the whole page: what the first
 * scene learns about this device, the next ones start with. Phones start a little lighter,
 * because a smooth picture feels sharper than a sharp one that stutters.
 */
const LEAST = 0.8;
/** Frames watched before deciding. A computer gets longer: on a big screen fewer pixels show at once. */
const PHONE_FRAMES = 30;
const COMPUTER_FRAMES = 90;

let ratio = 0;
/** Fewer pixels didn't help, so something else sets the pace, such as a battery saver. */
let settled = false;

const isPhone = () => window.matchMedia("(pointer: coarse)").matches;

function first() {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return Math.min(window.devicePixelRatio || 1, isPhone() ? (memory <= 4 ? 1.25 : 1.5) : 1.75);
}

export const sharpness = () => (ratio ||= first());

/** Watches one scene's frames. Returns true when the scene should take on the page's sharpness. */
export function watchSpeed() {
  const enough = isPhone() ? PHONE_FRAMES : COMPUTER_FRAMES;
  let drawn = sharpness();
  let frames = 0;
  let slow = 0;
  let total = 0;
  let next = 0;
  /** This scene's average frame just before its last step down, to see whether that step helped. */
  let before = 0;

  const judge = () => {
    const average = total / frames;
    const struggles = slow > frames * 0.4;
    frames = slow = total = 0;
    if (settled || next) return;
    if (before && average > before * 0.92) {
      settled = true;
      if (struggles) next = Math.min(first(), ratio + 0.25);
    } else if (struggles && ratio > LEAST) {
      before = average;
      next = Math.max(LEAST, ratio - (isPhone() && average > 30 ? 0.5 : 0.25));
    } else before = 0;
  };

  return (ms: number) => {
    // A new resolution takes a few frames' time itself, so it waits until nobody is scrolling.
    if (isResting()) {
      if (next) ratio = next;
      next = 0;
      if (drawn !== ratio) {
        drawn = ratio;
        frames = slow = total = 0;
        return true;
      }
    }
    if (ms > 250 || isBuilding()) return false;
    frames++;
    total += ms;
    if (ms > 21) slow++;
    if (frames >= enough) judge();
    return false;
  };
}
