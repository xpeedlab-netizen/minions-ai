import { createHash } from "node:crypto";

/**
 * Meta Conversions API — the server-side copy of the browser pixel's Lead event.
 *
 * Adblockers and iOS tracking prevention drop a real share of browser pixel events, and
 * a lead is the one event we cannot afford to lose from ad optimisation. So the contact
 * route sends the same Lead from the server. The browser fires it with the SAME
 * event_id (generated in ContactForm), and Meta deduplicates the pair into one.
 *
 * Gated on NEXT_PUBLIC_META_PIXEL_ID + META_CAPI_ACCESS_TOKEN; without both it is a
 * no-op. Failures are logged and never thrown — a dead Meta endpoint must not turn a
 * delivered lead into an error for the visitor.
 *
 * Contact details are SHA-256 hashed after Meta's normalisation rules before they
 * leave the server. Raw PII is never sent.
 */

const GRAPH_API_VERSION = process.env.META_CAPI_API_VERSION || "v24.0";

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export type MetaLeadInput = {
  eventId: string;
  name: string;
  contact: string;
  contactType: "email" | "phone";
  sourceUrl?: string;
  clientIp?: string;
  userAgent?: string;
  /** The _fbp cookie set by the browser pixel. */
  fbp?: string;
  /** The _fbc cookie, or one built from an fbclid in the landing URL. */
  fbc?: string;
};

export async function sendMetaLead(input: MetaLeadInput) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !accessToken) return;

  const [first, ...rest] = input.name.toLowerCase().trim().split(/\s+/);
  const last = rest.join(" ");

  const userData: Record<string, string | string[]> = {};
  if (input.contactType === "email") {
    userData.em = [sha256(input.contact.trim().toLowerCase())];
  } else {
    userData.ph = [sha256(input.contact.replace(/\D/g, ""))];
  }
  if (first) userData.fn = [sha256(first)];
  if (last) userData.ln = [sha256(last)];
  if (input.clientIp) userData.client_ip_address = input.clientIp;
  if (input.userAgent) userData.client_user_agent = input.userAgent;
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        action_source: "website",
        ...(input.sourceUrl ? { event_source_url: input.sourceUrl } : {}),
        user_data: userData,
      },
    ],
  };
  // Set in Vercel only while checking events in Events Manager → Test Events.
  if (process.env.META_CAPI_TEST_EVENT_CODE) {
    payload.test_event_code = process.env.META_CAPI_TEST_EVENT_CODE;
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      console.error("Meta CAPI: Lead rejected", res.status, await res.text().catch(() => ""));
    }
  } catch (err) {
    console.error("Meta CAPI: Lead request failed", err);
  }
}
