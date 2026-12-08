import { contactSchema, escapeHtml } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { json, sameOrigin } from "@/lib/api";
import { site } from "@/lib/content";

export const dynamic = "force-dynamic";

/**
 * Contact form → Resend e-mail.
 * Defences: same-origin check, body size cap, zod validation, honeypot,
 * minimum fill time, per-IP rate limit, HTML-escaped e-mail body.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, { status: 403 });

  const rl = rateLimit(`contact:${clientIp(req.headers)}`, 3, 10 * 60_000);
  if (!rl.ok) {
    return json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }

  const raw = await req.text();
  if (raw.length > 10_000) return json({ error: "Message is too large" }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Please check the form", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const { name, email, subject, message, company, startedAt } = parsed.data;

  // Bots: filled the hidden field or submitted in under 3 seconds. Pretend success.
  if (company || (startedAt && Date.now() - startedAt < 3000)) return json({ ok: true });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return json({ error: "The contact form isn't configured yet. Please e-mail me directly.", fallback: `mailto:${site.email}` }, { status: 503 });
  }

  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";
  const safe = { name: escapeHtml(name), email: escapeHtml(email), subject: escapeHtml(subject), message: escapeHtml(message).replace(/\n/g, "<br>") };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio: ${subject || `message from ${name}`}`.slice(0, 150),
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `<p><strong>From:</strong> ${safe.name} &lt;${safe.email}&gt;</p>${safe.subject ? `<p><strong>Subject:</strong> ${safe.subject}</p>` : ""}<hr><p>${safe.message}</p>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`[contact] Resend responded ${res.status}`);
      return json({ error: "Couldn't send right now. Please e-mail me directly.", fallback: `mailto:${site.email}` }, { status: 502 });
    }
  } catch {
    return json({ error: "Couldn't send right now. Please e-mail me directly.", fallback: `mailto:${site.email}` }, { status: 502 });
  }

  return json({ ok: true });
}
