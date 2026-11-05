/**
 * GA4 event helper.
 *
 * The site loads gtag.js directly in app/layout.tsx, gated on
 * NEXT_PUBLIC_GA_MEASUREMENT_ID, and until now nothing on the page fired a single
 * event — so we could see traffic but not what any of it did. This is the thinnest
 * thing that makes the funnel measurable.
 *
 * Deliberately NOT a provider abstraction. GA4 is the only sink, `gtag` is already
 * global, and a queue/context layer would be more code than the thing it wraps. If a
 * second analytics provider ever lands, change this file — every call site stays put.
 *
 * Every failure mode is a silent no-op: server render, missing env var, adblock, or a
 * script that has not finished loading. Analytics must never be able to break a page.
 *
 * SECOND SINK (2026-10-24): the Meta Pixel, loaded in app/layout.tsx and gated on
 * NEXT_PUBLIC_META_PIXEL_ID. Every event goes to both. The two events Meta has a
 * standard name for are mapped to it, because ad optimisation and the Events Manager
 * conversion columns only understand the standard names; the rest go as custom events
 * under our own name so they are still usable for retargeting audiences.
 */

declare global {
  interface Window {
    gtag?: (command: string, ...args: unknown[]) => void;
    fbq?: (command: string, ...args: unknown[]) => void;
    clarity?: (command: string, ...args: unknown[]) => void;
  }
}

/** Our events that have a Meta standard-event equivalent. */
const META_STANDARD_EVENTS: Partial<Record<AnalyticsEvent, string>> = {
  lead_submit: "Lead",
  phone_click: "Contact",
};

export type AnalyticsEvent =
  /** Any click on a booking CTA. `location` says which band it came from. */
  | "cta_click"
  /** Tap on a tel: link — the hero number or the mobile sticky bar. */
  | "phone_click"
  /** First play of a given call recording. */
  | "call_play"
  /** Listen-depth milestone on a recording: 25 / 50 / 75 / 100. */
  | "call_complete"
  /** Visitor picked an industry in the audience fork. */
  | "segment_select"
  /** A FAQ question was opened. */
  | "faq_open"
  /** Contact form submitted successfully. */
  | "lead_submit";

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

/**
 * The visitor's selected industry, held module-level so every event can carry it
 * without threading a prop through every band. Set by the audience fork; read by
 * `track`. Undefined until the visitor chooses, which is itself the useful default.
 */
let currentSegment: string | undefined;

export function setAnalyticsSegment(segment: string | undefined) {
  currentSegment = segment;
}

export function track(
  name: AnalyticsEvent,
  params: AnalyticsParams = {},
  /** Pass when the server also reports this event to the Conversions API, for dedup. */
  options: { metaEventId?: string } = {},
) {
  if (typeof window === "undefined") return;

  const payload = {
    ...(currentSegment ? { segment: currentSegment } : {}),
    ...params,
  };

  const gtag = window.gtag;
  if (typeof gtag === "function") gtag("event", name, payload);

  const fbq = window.fbq;
  if (typeof fbq === "function") {
    const standard = META_STANDARD_EVENTS[name];
    const eventOptions = options.metaEventId ? { eventID: options.metaEventId } : undefined;
    if (standard) fbq("track", standard, payload, eventOptions);
    else fbq("trackCustom", name, payload, eventOptions);
  }
}
