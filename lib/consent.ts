/**
 * Advertising-cookie consent (Meta Pixel + Conversions API).
 *
 * Scope decided 2026-10-24: only the Meta Pixel is consent-gated, and only visitors in
 * the EU/EEA, UK and Switzerland are asked. Everyone else is granted automatically
 * ("implied") after one country lookup. GA4 is not gated.
 *
 * The choice lives in one first-party cookie so the browser (pixel init script in
 * app/layout.tsx, ConsentBanner) and the server (CAPI in /api/contact) read the same
 * answer:
 *   granted — visitor accepted the banner
 *   denied  — visitor declined the banner
 *   implied — visitor is outside the consent region; no banner was shown
 *
 * The country comes from request headers, which is why it is looked up by /api/geo
 * and never in the root layout: reading headers there would turn every static page
 * dynamic (see [SEO-STATIC] in .claude/memory.md).
 */

export const CONSENT_COOKIE = "mai_consent";
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60;
/** Dispatched on window to reopen the banner (footer "Cookie preferences"). */
export const OPEN_CONSENT_EVENT = "mai:open-consent";

export type ConsentValue = "granted" | "denied" | "implied";

// EU 27 + EEA (IS, LI, NO) + UK + CH.
const CONSENT_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB", "CH",
]);

/**
 * Cloudflare sits in front of Vercel, so its header is the more accurate one;
 * Vercel's is the fallback.
 */
export function countryFromHeaders(headers: Headers): string | null {
  return headers.get("cf-ipcountry") || headers.get("x-vercel-ip-country") || null;
}

/** Unknown or anonymised countries (missing, Cloudflare "XX", Tor "T1") are asked. */
export function consentRequired(country: string | null | undefined): boolean {
  if (!country) return true;
  const code = country.toUpperCase();
  if (code === "XX" || code === "T1") return true;
  return CONSENT_COUNTRIES.has(code);
}

export function parseConsent(value: string | null | undefined): ConsentValue | null {
  return value === "granted" || value === "denied" || value === "implied" ? value : null;
}

/** Server-side gate for the Conversions API. */
export function metaAllowed(consent: ConsentValue | null, country: string | null): boolean {
  if (consent === "granted") return true;
  if (consent === "denied") return false;
  return !consentRequired(country);
}
