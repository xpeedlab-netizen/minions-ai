"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import RecaptchaField from "@/components/ui/RecaptchaField";
import { form, volumeOptions, type Copy } from "@/lib/data/bangla-copy";
import { callsWithinTheHour } from "@/lib/data/booking";
import PickTime, { type Lead } from "./PickTime";
import { T } from "./lang";
import { isPhone, submitLead, toAsciiDigits } from "./submitLead";

/** With a site key set, the server rejects a form sent without the tick. */
const NEEDS_CAPTCHA = Boolean(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY);

const INPUT =
  "mt-2 min-h-12 w-full rounded-xl border border-ink/25 bg-white px-4 text-lg text-ink focus:outline-none focus:ring-2 focus:ring-teal placeholder:text-ink/60";

function Field({ id, label, children }: { id: string; label: Copy; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-lg font-semibold leading-snug">
        <T v={label} />
      </label>
      {children}
    </div>
  );
}

/** Below this the agent rarely pays off, and we say so. */
const FEW_CALLS = ["0–20", "20–50"];

/** The headline's question, answered with one tap. */
function VolumePicker({ volume, onPick }: { volume: string; onPick: (volume: string) => void }) {
  return (
    <fieldset>
      <legend className="text-lg font-semibold leading-snug">
        <T v={form.volume} />
      </legend>
      {/* Three on the first row, two on the second, both full width. */}
      <div className="mt-3 grid grid-cols-[repeat(6,minmax(0,1fr))] gap-2">
        {volumeOptions.map((option, i) => (
          <label key={option.en} className={`relative cursor-pointer ${i < 3 ? "col-span-2" : "col-span-3"}`}>
            <input
              type="radio"
              name="volume"
              value={option.en}
              required
              checked={volume === option.en}
              onChange={() => onPick(option.en)}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="flex min-h-14 items-center justify-center rounded-xl border border-ink/25 bg-white text-xl font-semibold tabular-nums transition duration-150 ease-out peer-checked:border-teal peer-checked:bg-teal peer-checked:text-white peer-hover:border-teal peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal peer-active:scale-[0.97]">
              <T v={option} />
            </span>
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {FEW_CALLS.includes(volume) && (
          <p className="mt-3 text-pretty text-base leading-relaxed text-ink/75">
            <T v={form.fit} />
          </p>
        )}
      </div>
    </fieldset>
  );
}

/** Google's box brings a lot of code, so it is fetched when the visitor gets near the form. */
function Captcha({ onToken }: { onToken: (token: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "100% 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    // Its height is kept from the start. The box is a fixed 304px, wider than the form on the smallest phones.
    <div ref={box} className={`max-[375px]:w-0 max-[375px]:origin-left max-[375px]:scale-[0.78] ${NEEDS_CAPTCHA ? "min-h-[78px]" : ""}`}>
      {near && <RecaptchaField onVerify={onToken} onExpired={() => onToken(null)} hl="bn" />}
    </div>
  );
}

function Done({ lead }: { lead: Lead }) {
  // Set once, when the form goes, so the promise can't change while the visitor reads it.
  const [soon] = useState(() => callsWithinTheHour());
  return (
    <div role="status" className="self-start rounded-2xl bg-cream p-5 text-ink sm:p-8">
      <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
      <h3 className="mt-4 text-3xl font-semibold">
        <T v={form.doneTitle} />
      </h3>
      <p className="mt-2 text-lg text-ink/75">
        <T v={soon ? form.doneBodyDay : form.doneBodyNight} />
      </p>
      <PickTime lead={lead} />
    </div>
  );
}

export default function LeadForm({ volume, onVolume }: { volume: string; onVolume: (volume: string) => void }) {
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [lead, setLead] = useState<Lead | null>(null);
  const [error, setError] = useState<Copy | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const phone = toAsciiDigits(String(data.get("phone") ?? "")).trim();
    if (!isPhone(phone)) return setError(form.badPhone);
    if (NEEDS_CAPTCHA && !token) return setError(form.captcha);
    setError(null);
    setStatus("sending");
    try {
      await submitLead(data, phone, token);
      setLead({ name: String(data.get("name")).trim(), company: String(data.get("company")).trim(), phone });
    } catch (err) {
      console.error("Bangla lead form:", err);
      setError(form.failed);
      setStatus("idle");
    }
  };

  if (lead) return <Done lead={lead} />;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-2xl bg-cream p-5 text-ink sm:p-8">
      <div className="sr-only" aria-hidden="true">
        <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
      </div>
      <VolumePicker volume={volume} onPick={onVolume} />
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
        <Field id="bn-name" label={form.name}>
          <input id="bn-name" name="name" required autoComplete="name" className={INPUT} />
        </Field>
        <Field id="bn-company" label={form.company}>
          <input id="bn-company" name="company" required autoComplete="organization" className={INPUT} />
        </Field>
      </div>
      <Field id="bn-phone" label={form.phone}>
        <input id="bn-phone" name="phone" type="tel" placeholder="01XXXXXXXXX" required autoComplete="tel" className={INPUT} />
      </Field>
      <Captcha onToken={setToken} />
      {error && (
        <p role="alert" className="text-lg text-coral-text">
          <T v={error} />
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={status === "sending"}>
        <T v={status === "sending" ? form.sending : form.submit} />
      </Button>
    </form>
  );
}
