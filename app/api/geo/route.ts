import type { NextRequest } from "next/server";
import { consentRequired, countryFromHeaders } from "@/lib/consent";

/**
 * Tells the consent banner whether this visitor must be asked before the Meta Pixel
 * runs. Lives here rather than in the root layout so the layout never reads request
 * headers (see lib/consent.ts). Returns only the boolean, not the country.
 */
export function GET(request: NextRequest) {
  return Response.json(
    { consentRequired: consentRequired(countryFromHeaders(request.headers)) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
