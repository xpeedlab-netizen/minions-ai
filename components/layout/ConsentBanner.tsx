"use client";

import { useEffect, useState } from "react";
import { isBanglaPage } from "@/lib/bangla-paths";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  OPEN_CONSENT_EVENT,
  parseConsent,
  type ConsentValue,
} from "@/lib/consent";

/**
 * Cookie banner for the Meta Pixel. Rules live in lib/consent.ts.
 *
 * The pixel init script in app/layout.tsx starts every page with consent revoked
 * unless the cookie already says granted/implied, so nothing reaches Meta before this
 * component has decided. Meta holds events fired while revoked and sends them if
 * consent is granted later in the same page.
 *
 * Accept and Decline are deliberately the same size and weight — a dimmed "decline"
 * is the pattern EU regulators single out.
 */

function readConsent(): ConsentValue | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  return parseConsent(match?.[1]);
}

function writeConsent(value: ConsentValue) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
}

function setMetaConsent(granted: boolean) {
  window.fbq?.("consent", granted ? "grant" : "revoke");
  const state = granted ? "granted" : "denied";
  window.clarity?.("consentv2", { ad_Storage: state, analytics_Storage: state });
}

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const open = () => setVisible(true);
    window.addEventListener(OPEN_CONSENT_EVENT, open);

    const stored = readConsent();
    if (stored === "granted" || stored === "implied") {
      setMetaConsent(true);
    } else if (stored === null) {
      fetch("/api/geo")
        .then((res) => (res.ok ? res.json() : { consentRequired: true }))
        .catch(() => ({ consentRequired: true }))
        .then(({ consentRequired }: { consentRequired: boolean }) => {
          if (consentRequired) {
            setVisible(true);
          } else {
            writeConsent("implied");
            setMetaConsent(true);
          }
        });
    }

    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  // Never shown on /bangla (Parvej, 2026-12-25): it covered the call button on phones.
  // Visitors who would have been asked simply stay un-granted there, so nothing reaches Meta.
  if (!visible || isBanglaPage(pathname)) return null;

  const choose = (granted: boolean) => {
    writeConsent(granted ? "granted" : "denied");
    setMetaConsent(granted);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="consent-title"
      className="fixed inset-x-4 bottom-20 z-[60] rounded-2xl border border-border bg-white p-5 shadow-2xl md:inset-x-auto md:bottom-6 md:left-6 md:max-w-md"
    >
      <p id="consent-title" className="font-heading text-base font-bold text-ink">
        Cookies for ads and analytics
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/75">
        With your OK we use the Meta Pixel and Microsoft Clarity, which set cookies, share
        page visits and form submissions with Meta to measure our ads, and record how
        visitors use the site. Details in our{" "}
        <Link href="/privacy" className="text-teal underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => choose(false)}
          className="min-h-12 rounded-xl border-2 border-teal px-4 font-heading text-base font-bold text-teal transition-colors hover:bg-teal/5 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="min-h-12 rounded-xl border-2 border-teal bg-teal px-4 font-heading text-base font-bold text-white transition-colors hover:bg-teal-dark focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
