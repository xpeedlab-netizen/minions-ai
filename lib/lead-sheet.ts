/**
 * Saves each lead as a row in a Google Sheet, through the Apps Script in
 * scripts/lead-sheet.gs. Stands beside the email, so a lead survives if one of them fails.
 *
 * Gated on LEADS_SHEET_URL + LEADS_SHEET_SECRET; without both it is a no-op. Never throws.
 */

const TIMEOUT_MS = 10_000;

export type SheetLead = {
  name: string;
  contact: string;
  message: string;
  attribution: readonly (readonly [string, string])[];
};

/** Reads "Company: X" style lines, which the forms fold into the message. */
function lineValue(message: string, label: string) {
  const line = message.split("\n").find((text) => text.startsWith(`${label}: `));
  return line ? line.slice(label.length + 2).trim() : "";
}

export function toSheetRow({ name, contact, message, attribution }: SheetLead) {
  const page = attribution.find(([key]) => key === "page")?.[1] ?? "";
  return {
    name,
    contact,
    company: lineValue(message, "Company"),
    calls: lineValue(message, "Calls a day"),
    message,
    page,
    source: attribution
      .filter(([key]) => key !== "page")
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n"),
  };
}

/** True only when the sheet confirmed the row. */
export async function saveLeadToSheet(lead: SheetLead): Promise<boolean> {
  const url = process.env.LEADS_SHEET_URL;
  const secret = process.env.LEADS_SHEET_SECRET;
  if (!url || !secret) return false;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, ...toSheetRow(lead) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = await res.json();
    if (data?.ok === true) return true;
    console.error("Lead sheet: row was refused", data?.error);
  } catch (err) {
    console.error("Lead sheet: could not save", err instanceof Error ? err.message : err);
  }
  return false;
}
