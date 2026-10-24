"use client";

import { OPEN_CONSENT_EVENT } from "@/lib/consent";

/**
 * Footer control that reopens the consent banner, so withdrawing consent is as easy
 * as giving it. A client leaf so Footer itself stays a server component.
 */
export default function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className={className}
    >
      Cookie preferences
    </button>
  );
}
