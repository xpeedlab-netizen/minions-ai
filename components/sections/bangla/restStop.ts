import type Lenis from "lenis";
import type { VirtualScrollData } from "lenis";

/** Marks the one place where the scroll comes to rest by itself: Priya's call button. */
export const REST = "data-scroll-rest";

/** A pause this long between wheel ticks means a new push, not the tail of the last one. */
const NEW_PUSH = 160;
/** However long the wheel keeps turning, the page moves on after this. */
const LONGEST_HOLD = 900;

/** On touch the browser does it, momentum included. Off while the page glides to a link by itself. */
export const TOUCH_REST = ["pointer-coarse:snap-y", "pointer-coarse:snap-proximity", "[&.lenis-smooth]:snap-none!"];

/** For the wheel: a push that would run past the resting place ends there, and the next push leaves it. */
export function makeWheelRest(getLenis: () => Lenis | null) {
  let heldAt = -Infinity;
  let lastTick = -Infinity;
  let holding = false;

  return ({ deltaY, event }: VirtualScrollData) => {
    const lenis = getLenis();
    if (!lenis || event.type !== "wheel" || (event as WheelEvent).ctrlKey || lenis.isStopped) return true;
    const now = performance.now();
    const samePush = now - lastTick < NEW_PUSH;
    lastTick = now;
    if (holding && samePush && now - heldAt < LONGEST_HOLD) {
      event.preventDefault();
      return false;
    }
    holding = false;

    const mark = document.querySelector(`[${REST}]`);
    if (!mark) return true;
    const rest = Math.round(mark.getBoundingClientRect().top + window.scrollY);
    const from = lenis.targetScroll;
    const past = deltaY > 0 ? from < rest - 1 && from + deltaY >= rest : from > rest + 1 && from + deltaY <= rest;
    if (!past) return true;
    holding = true;
    heldAt = now;
    event.preventDefault();
    lenis.scrollTo(rest, { lerp: 0.07 });
    return false;
  };
}
