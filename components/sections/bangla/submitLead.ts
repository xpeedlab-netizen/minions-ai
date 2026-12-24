import { track } from "@/lib/analytics";
import { validateContact } from "@/lib/validation";

const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];

/** ০১৭… to 017…: the shared phone check and the call list only read ASCII digits. */
export function toAsciiDigits(value: string) {
  return value.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
}

export const toBanglaDigits = (value: string) => value.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

export function isPhone(value: string) {
  return validateContact(value).type === "phone";
}

function attribution() {
  const params = new URLSearchParams(window.location.search);
  const found = ATTRIBUTION_KEYS.flatMap((key) => {
    const value = params.get(key)?.trim();
    return value ? [[key, value.slice(0, 500)]] : [];
  });
  return { page: "/bangla", ...Object.fromEntries(found) };
}

/** Sends the form through the site's existing contact email. Throws if it did not go. */
export async function submitLead(data: FormData, phone: string, recaptchaToken: string | null) {
  const field = (name: string) => String(data.get(name) ?? "").trim();
  const metaEventId = crypto.randomUUID();
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: field("name"),
      contact: phone,
      need: [
        "Bangla agent demo request",
        `Company: ${field("company")}`,
        `Calls a day: ${field("volume")}`,
        `Wants: ${field("need") || "(not filled in)"}`,
      ].join("\n"),
      recaptchaToken,
      botField: field("website_hp"),
      attribution: attribution(),
      metaEventId,
    }),
  });
  if (!res.ok) throw new Error(`Contact API returned ${res.status}`);
  track("lead_submit", { location: "bangla_form", volume: field("volume") }, { metaEventId });
}
