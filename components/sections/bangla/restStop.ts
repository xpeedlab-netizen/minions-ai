import type Lenis from "lenis";
import type { VirtualScrollData } from "lenis";

/** Marks the one place where the scroll comes to rest by itself: Priya's call button. */
export const REST = "data-scroll-rest";

/** A pause this long between wheel ticks means a new push, not the tail of the last one. */
const NEW_PUSH = 160;
/** After landing, a wheel that never stopped turning is held this much longer. */
const AFTER_LANDING = 150;
/** Shortest and longest landing, in seconds. */
const LANDING = [0.7, 1.25];

/** Carries on at the speed the page already has and slows to nothing: no jolt, no creeping at the end. */
export function landing(distance: number, speed: number) {
  const duration = Math.min(LANDING[1], Math.max(LANDING[0], speed > 0 ? (2 * distance) / speed : 0));
  // Steeper than 2.5 would shoot past the place and come back.
  const s = Math.min(2.5, Math.max(1, (speed * duration) / distance));
  return { duration, easing: (t: number) => t * (s + t * t * (10 - 6 * s + t * (8 * s - 15 + t * (6 - 3 * s)))) };
}

/** On touch the browser does it, momentum included. Off while the page glides to a link by itself. */
export const TOUCH_REST = ["pointer-coarse:snap-y", "pointer-coarse:snap-proximity", "[&.lenis-smooth]:snap-none!"];

/** For the wheel: a push that would run past the resting place ends there, and the next push leaves it. */
export function makeWheelRest(getLenis: () => Lenis | null) {
  let heldUntil = -Infinity;
  let lastTick = -Infinity;
  let holding = false;

  return ({ deltaY, event }: VirtualScrollData) => {
    const lenis = getLenis();
    if (!lenis || event.type !== "wheel" || (event as WheelEvent).ctrlKey || lenis.isStopped) return true;
    const now = performance.now();
    const samePush = now - lastTick < NEW_PUSH;
    lastTick = now;
    if (holding && samePush && now < heldUntil) {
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
    event.preventDefault();
    const way = Math.sign(deltaY);
    const speed = (from - lenis.animatedScroll) * way * (lenis.options.lerp ?? 0.1) * 60;
    const land = landing(Math.max(1, (rest - lenis.animatedScroll) * way), speed);
    heldUntil = now + land.duration * 1000 + AFTER_LANDING;
    lenis.scrollTo(rest, land);
    return false;
  };
}
