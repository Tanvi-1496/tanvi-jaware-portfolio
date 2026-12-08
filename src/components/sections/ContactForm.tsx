"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { SendIcon } from "../ui/icons";

type Status = { state: "idle" | "sending" | "sent" | "error"; message?: string; fallback?: string; fields?: Record<string, string[] | undefined> };

export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const startedAt = useRef<number>(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, startedAt: startedAt.current }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        form.reset();
        setStatus({ state: "sent", message: "Thanks! Your message is on its way. I'll reply soon." });
      } else {
        setStatus({ state: "error", message: body.error ?? "Something went wrong.", fallback: body.fallback, fields: body.fields });
      }
    } catch {
      setStatus({ state: "error", message: "Network error. Please try again or e-mail me directly.", fallback: `mailto:${email}` });
    }
  }

  const field = "w-full rounded-xl border border-line bg-bg/50 px-4 py-3 text-fg placeholder:text-faint transition focus:border-lavender focus:outline-none";
  const err = (k: string) => status.fields?.[k]?.[0];

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false} aria-describedby="contact-status">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm text-muted">Name</span>
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} placeholder="Your name" aria-invalid={!!err("name")} />
          {err("name") ? <span className="mt-1 block text-xs text-hard">{err("name")}</span> : null}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm text-muted">E-mail</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" className={field} placeholder="you@company.com" aria-invalid={!!err("email")} />
          {err("email") ? <span className="mt-1 block text-xs text-hard">{err("email")}</span> : null}
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm text-muted">Subject (optional)</span>
        <input name="subject" maxLength={120} className={field} placeholder="Internship opportunity, collaboration…" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-muted">Message</span>
        <textarea name="message" required minLength={10} maxLength={3000} rows={5} className={`${field} resize-y`} placeholder="Hi Tanvi, …" aria-invalid={!!err("message")} />
        {err("message") ? <span className="mt-1 block text-xs text-hard">{err("message")}</span> : null}
      </label>
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary disabled:opacity-60" disabled={status.state === "sending"}>
          <SendIcon size={15} /> {status.state === "sending" ? "Sending…" : "Send message"}
        </button>
        <p id="contact-status" role="status" aria-live="polite" className={`text-sm ${status.state === "error" ? "text-hard" : "text-ok"}`}>
          {status.message}
          {status.fallback ? (
            <>
              {" "}
              <a href={status.fallback} className="underline">
                {email}
              </a>
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
