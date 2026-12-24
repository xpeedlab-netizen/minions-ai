"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import RecaptchaField from "@/components/ui/RecaptchaField";
import { form, volumeOptions, type Copy } from "@/lib/data/bangla-copy";
import { T, useText } from "./lang";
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

function Done() {
  return (
    <div role="status" className="self-start rounded-2xl bg-cream p-7 text-ink sm:p-9">
      <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
      <h3 className="mt-4 text-3xl font-semibold">
        <T v={form.doneTitle} />
      </h3>
      <p className="mt-2 text-lg text-ink/75">
        <T v={form.doneBody} />
      </p>
    </div>
  );
}

export default function LeadForm({ onVolume }: { onVolume: (volume: string) => void }) {
  const text = useText();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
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
      setStatus("done");
    } catch (err) {
      console.error("Bangla lead form:", err);
      setError(form.failed);
      setStatus("idle");
    }
  };

  if (status === "done") return <Done />;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-2xl bg-cream p-5 text-ink sm:p-8">
      <div className="sr-only" aria-hidden="true">
        <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
      </div>
      <Field id="bn-name" label={form.name}>
        <input id="bn-name" name="name" required autoComplete="name" className={INPUT} />
      </Field>
      <Field id="bn-company" label={form.company}>
        <input id="bn-company" name="company" required autoComplete="organization" className={INPUT} />
      </Field>
      <Field id="bn-phone" label={form.phone}>
        <input id="bn-phone" name="phone" type="tel" placeholder="01XXXXXXXXX" required autoComplete="tel" className={INPUT} />
      </Field>
      <Field id="bn-volume" label={form.volume}>
        <select id="bn-volume" name="volume" required defaultValue="" onChange={(e) => onVolume(e.target.value)} className={INPUT}>
          <option value="" disabled />
          {volumeOptions.map((option) => (
            <option key={option.en} value={option.en}>
              {text(option)}
            </option>
          ))}
        </select>
      </Field>
      <Field id="bn-need" label={form.need}>
        <textarea id="bn-need" name="need" rows={3} className={`${INPUT} py-3`} />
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
