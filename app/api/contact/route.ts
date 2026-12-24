import { after, type NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { validateContact } from "@/lib/validation";
import { sendMetaLead } from "@/lib/meta-capi";
import { saveLeadToSheet } from "@/lib/lead-sheet";
import { CONSENT_COOKIE, countryFromHeaders, metaAllowed, parseConsent } from "@/lib/consent";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function verifyRecaptcha(token: string): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    // If not configured in environment, allow in local/preview environments
    return true;
  }

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });

    const data = await res.json();
    return Boolean(data.success);
  } catch (err) {
    console.error("reCAPTCHA verification error:", err);
    return false;
  }
}

async function sendLeadEmail(lead: {
  name: string;
  contact: string;
  contactType: string | undefined;
  need: string;
  attributionText: string;
  attributionHtml: string;
}): Promise<boolean> {
  const { name, contact, contactType, need, attributionText, attributionHtml } = lead;
  const smtpUser = process.env.CONTACT_SMTP_USER;
  const smtpPass = process.env.CONTACT_SMTP_PASS;
  const emailTo = process.env.CONTACT_EMAIL_TO;

  if (!smtpUser || !smtpPass || !emailTo) {
    console.error("Contact form: missing SMTP env vars");
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: smtpUser, pass: smtpPass },
  });

  try {
    await transporter.sendMail({
      from: `"Minions.AI Website" <${smtpUser}>`,
      to: emailTo,
      replyTo: contactType === "email" ? contact : undefined,
      subject: `New contact form submission from ${name}`,
      text: `Name: ${name}\nContact: ${contact} (${contactType})\n\nMessage:\n${need}\n\nAttribution:\n${attributionText}`,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Contact:</strong> ${escapeHtml(contact)} (<em>${contactType}</em>)</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(need).replace(/\n/g, "<br>")}</p>
        <p><strong>Attribution:</strong></p>
        <ul>${attributionHtml}</ul>
      `,
    });
    return true;
  } catch (err) {
    console.error("Contact form: failed to send email", err);
    return false;
  }
}

export async function POST(request: NextRequest) {
  let body: {
    name?: unknown;
    contact?: unknown;
    need?: unknown;
    recaptchaToken?: unknown;
    botField?: unknown;
    attribution?: unknown;
    metaEventId?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot spam check
  if (body.botField) {
    return Response.json({ ok: true }, { status: 200 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  const need = typeof body.need === "string" ? body.need.trim() : "";
  const recaptchaToken =
    typeof body.recaptchaToken === "string" ? body.recaptchaToken.trim() : "";
  const attribution =
    body.attribution && typeof body.attribution === "object" && !Array.isArray(body.attribution)
      ? Object.entries(body.attribution)
          .filter((entry): entry is [string, string] => typeof entry[1] === "string")
          .map(([key, value]) => [key.slice(0, 60), value.trim().slice(0, 500)] as const)
          .filter(([, value]) => value.length > 0)
      : [];
  const attributionText = attribution.length
    ? attribution.map(([key, value]) => `${key}: ${value}`).join("\n")
    : "None";
  const attributionHtml = attribution.length
    ? attribution
        .map(([key, value]) => `<li><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</li>`)
        .join("")
    : "<li>None</li>";

  if (!name || !contact || !need) {
    return Response.json(
      { error: "Name, contact, and message are all required." },
      { status: 400 },
    );
  }

  // Email & phone validation
  const validation = validateContact(contact);
  if (!validation.isValid) {
    return Response.json(
      { error: validation.error || "Please provide a valid email or phone number." },
      { status: 400 },
    );
  }

  // reCAPTCHA validation
  if (process.env.RECAPTCHA_SECRET_KEY && !recaptchaToken) {
    return Response.json(
      { error: "reCAPTCHA verification is required. Please check the box." },
      { status: 400 },
    );
  }

  if (recaptchaToken) {
    const isHuman = await verifyRecaptcha(recaptchaToken);
    if (!isHuman) {
      return Response.json(
        { error: "reCAPTCHA verification failed. Please try again." },
        { status: 400 },
      );
    }
  }

  // Either one is enough to say "sent": the lead has reached us.
  const [emailed, saved] = await Promise.all([
    sendLeadEmail({
      name,
      contact,
      contactType: validation.type,
      need,
      attributionText,
      attributionHtml,
    }),
    saveLeadToSheet({ name, contact, message: need, attribution }),
  ]);

  if (!emailed && !saved) {
    return Response.json(
      { error: "Failed to send your message. Please try again." },
      { status: 502 },
    );
  }

  // Server-side copy of the browser's Lead, scheduled only once the lead has reached us,
  // so Meta never counts a lead we did not actually receive. after() keeps it off the
  // visitor's response time. Same consent rule as the browser pixel (lib/consent.ts).
  const metaEventId =
    typeof body.metaEventId === "string" ? body.metaEventId.slice(0, 100) : "";
  const metaConsent = metaAllowed(
    parseConsent(request.cookies.get(CONSENT_COOKIE)?.value),
    countryFromHeaders(request.headers),
  );
  if (
    metaEventId &&
    metaConsent &&
    (validation.type === "email" || validation.type === "phone")
  ) {
    const fbclid = attribution.find(([key]) => key === "fbclid")?.[1];
    const fbc =
      request.cookies.get("_fbc")?.value ||
      (fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined);
    const contactType = validation.type;
    after(() =>
      sendMetaLead({
        eventId: metaEventId,
        name,
        contact,
        contactType,
        sourceUrl: request.headers.get("referer") || undefined,
        clientIp: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
        fbp: request.cookies.get("_fbp")?.value,
        fbc,
      }),
    );
  }

  return Response.json({ ok: true }, { status: 200 });
}
