import { cancelFrame, frame } from "framer-motion";
import { callProgressAt, lineStart } from "./callTiming";
import { clamp01 } from "./motion";
import { jumpTo } from "./SmoothScroll";

const NUDGE = 70;
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"]);

/** Fades out, then stops at the start. Phones that lock the volume just stop. */
function fadeOut(el: HTMLAudioElement) {
  const from = performance.now();
  const step = (now: number) => {
    // The frame can be stamped just before the tap, and a volume over 1 throws.
    const left = clamp01(1 - (now - from) / 280);
    if (left > 0 && !el.paused) {
      el.volume = left;
      requestAnimationFrame(step);
      return;
    }
    el.pause();
    el.volume = 1;
  };
  requestAnimationFrame(step);
}

/**
 * Moves the page along with the voice, so the 3D phone, the order card and the lines need no
 * second clock. The moment the visitor scrolls, taps a link or uses the keyboard, `leave` runs
 * and the page is theirs again, exactly where it stands.
 */
function followVoice(seconds: () => number, section: HTMLElement, talk: readonly [number, number], leave: () => void) {
  const startedAt = window.scrollY;
  const began = performance.now();
  let set = startedAt;
  let pushed = 0;
  let touching = false;
  let finger = 0;

  const push = (by: number) => {
    pushed += by;
    if (Math.abs(pushed) > NUDGE) leave();
  };
  const wheel = (e: WheelEvent) => push(e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY);
  const touchStart = (e: TouchEvent) => {
    touching = true;
    finger = e.touches[0].clientY;
  };
  const touchMove = (e: TouchEvent) => {
    const now = e.touches[0].clientY;
    push(finger - now);
    finger = now;
  };
  const touchEnd = () => {
    touching = false;
    set = window.scrollY;
  };
  const key = (e: KeyboardEvent) => {
    if (SCROLL_KEYS.has(e.key) && !(e.key === " " && e.target instanceof HTMLButtonElement)) leave();
  };
  const click = (e: MouseEvent) => {
    if (e.target instanceof Element && e.target.closest("a")) leave();
  };
  const tick = () => {
    if (touching) return;
    // Something else moved the page a long way, such as dragging the scrollbar.
    if (Math.abs(window.scrollY - set) > 160) return leave();
    const top = section.getBoundingClientRect().top + window.scrollY;
    const room = section.offsetHeight - window.innerHeight;
    const target = top + room * (talk[0] + (talk[1] - talk[0]) * callProgressAt(seconds()));
    const settle = clamp01((performance.now() - began) / 700);
    const eased = settle * settle * (3 - 2 * settle);
    const next = startedAt + (target - startedAt) * eased;
    set = next;
    jumpTo(next);
  };

  const quiet = { passive: true, capture: true } as const;
  window.addEventListener("wheel", wheel, quiet);
  window.addEventListener("touchstart", touchStart, quiet);
  window.addEventListener("touchmove", touchMove, quiet);
  window.addEventListener("touchend", touchEnd, quiet);
  window.addEventListener("touchcancel", touchEnd, quiet);
  window.addEventListener("keydown", key, true);
  window.addEventListener("click", click, true);
  frame.setup(tick, true);
  return () => {
    cancelFrame(tick);
    window.removeEventListener("wheel", wheel, true);
    window.removeEventListener("touchstart", touchStart, true);
    window.removeEventListener("touchmove", touchMove, true);
    window.removeEventListener("touchend", touchEnd, true);
    window.removeEventListener("touchcancel", touchEnd, true);
    window.removeEventListener("keydown", key, true);
    window.removeEventListener("click", click, true);
  };
}

/** How long the page must stand still before the voice picks up the line on screen. */
const SETTLE = 140;
/** The call counts as on screen from just before its first line until its last moments. */
const EARLY = 0.03;

function stopOthers(el: HTMLAudioElement) {
  document.querySelectorAll<HTMLAudioElement>("audio[data-real-call]").forEach((other) => {
    if (other !== el) other.pause();
  });
}

type Place = { section: HTMLElement; talk: readonly [number, number] };

/**
 * Plays the call, only ever from its button. With a `place` the voice then leads the page.
 * Scrolling takes the page back without cutting the voice, and wherever the visitor stops, the
 * voice picks up that line. Scrolling away from the call stops it.
 */
export function createCallPlayer(el: HTMLAudioElement, place: Place | null, onPlaying: (playing: boolean) => void) {
  let playing = false;
  let touching = false;
  let timer = 0;
  let release: (() => void) | undefined;

  const yieldPage = () => {
    release?.();
    release = undefined;
  };
  const letGo = () => {
    yieldPage();
    playing = false;
    onPlaying(false);
  };
  const stop = () => {
    letGo();
    if (!el.paused) fadeOut(el);
  };
  /** How far into the call the page stands, or null when it is somewhere else. */
  const here = () => {
    if (!place) return null;
    const { section, talk } = place;
    const at = -section.getBoundingClientRect().top / (section.offsetHeight - window.innerHeight);
    if (at < talk[0] - EARLY || at > talk[1] - 0.01) return null;
    return clamp01((at - talk[0]) / (talk[1] - talk[0]));
  };
  /** The visitor took the page. If that already carried it past the call, the voice stops too. */
  const taken = () => {
    yieldPage();
    if (playing && here() === null) stop();
  };
  const follow = () => {
    if (place && !release) release = followVoice(() => el.currentTime, place.section, place.talk, taken);
  };
  const start = () => {
    if (!el.paused) return;
    el.currentTime = 0;
    el.volume = 1;
    el.play().then(() => {
      if (el.paused) return;
      playing = true;
      onPlaying(true);
    }, () => {
      if (el.paused) letGo();
    });
  };
  const settle = () => {
    const at = here();
    if (!playing || at === null || touching || release) return;
    const from = lineStart(at);
    if (lineStart(callProgressAt(el.currentTime)) !== from) el.currentTime = from;
    follow();
  };
  const soon = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, SETTLE);
  };

  const scroll = () => {
    if (!playing || release) return;
    if (here() === null) stop();
    else soon();
  };
  const touchStart = () => {
    touching = true;
  };
  const touchEnd = (e: TouchEvent) => {
    touching = e.touches.length > 0;
    soon();
  };
  const quiet = { passive: true } as const;
  if (place) {
    window.addEventListener("scroll", scroll, quiet);
    window.addEventListener("touchstart", touchStart, quiet);
    window.addEventListener("touchend", touchEnd, quiet);
    window.addEventListener("touchcancel", touchEnd, quiet);
  }

  return {
    toggle() {
      if (playing) return stop();
      yieldPage();
      stopOthers(el);
      start();
      // The button always tells the call from the top, so the page goes there first.
      if (!el.paused) follow();
    },
    /** The audio stopped: at its end, or because another recording started. */
    paused: letGo,
    destroy() {
      window.clearTimeout(timer);
      yieldPage();
      el.pause();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
    },
  };
}
