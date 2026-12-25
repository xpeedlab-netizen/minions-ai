import type Lenis from "lenis";

/** What the page's scroll is doing right now, for everything that has to move with it or wait for it. */

let wheel: Lenis | null = null;
let movedAt = 0;

export function setWheel(lenis: Lenis | null) {
  wheel = lenis;
}

/** Goes straight to a place on the page and drops any glide still running. */
export function jumpTo(top: number) {
  if (wheel) wheel.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top });
}

/** True while the wheel's own smoothing moves the page. False for touch, keys and the scrollbar. */
export const isGliding = () => wheel?.isScrolling === "smooth";

/** Call once: notes every movement, so heavy work can wait for the page to rest. */
export function watchScroll() {
  const moved = () => {
    movedAt = performance.now();
  };
  const kinds = ["scroll", "wheel", "touchmove"] as const;
  kinds.forEach((kind) => window.addEventListener(kind, moved, { passive: true }));
  return () => kinds.forEach((kind) => window.removeEventListener(kind, moved));
}

export const isResting = () => performance.now() - movedAt > 150;

/** Runs `work` once the page has come to rest. */
export function whenResting(work: () => void) {
  const id = setInterval(() => {
    if (!isResting()) return;
    clearInterval(id);
    work();
  }, 100);
}
