"use client";

import { useState, type FormEvent } from "react";
import { CloseIcon, SendIcon, SparkIcon } from "./icons";

const SUGGESTIONS = ["What DevOps tools has Tanvi used?", "Tell me about ObserveX", "What is Tanvi's academic record?"];

/** "Ask my portfolio": rendered only when GEMINI_API_KEY is configured on the server. */
export function Assistant() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<{ q: string; a: string; error?: boolean }[]>([]);
  const [busy, setBusy] = useState(false);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setBusy(true);
    setQ("");
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) });
      const body = await res.json().catch(() => ({}));
      setLog((l) => [...l, { q: question, a: body.answer ?? body.error ?? "Something went wrong.", error: !res.ok }]);
    } catch {
      setLog((l) => [...l, { q: question, a: "Network error.", error: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      {open ? (
        <div role="dialog" aria-label="Ask about Tanvi" className="glass mb-3 flex max-h-[70vh] w-[min(380px,calc(100vw-2.5rem))] flex-col rounded-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-medium text-fg">Ask about Tanvi</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="text-muted hover:text-fg">
              <CloseIcon size={16} />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm" aria-live="polite">
            {log.length === 0 ? (
              <div className="space-y-2">
                <p className="text-muted">Answers come only from this portfolio's content and may still contain mistakes.</p>
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="block w-full rounded-lg border border-line px-3 py-2 text-left text-fg hover:border-lavender">
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              log.map((m, i) => (
                <div key={i} className="space-y-1.5">
                  <p className="ml-8 rounded-xl bg-violet/20 px-3 py-2 text-fg">{m.q}</p>
                  <p className={`mr-6 whitespace-pre-line rounded-xl border border-line px-3 py-2 ${m.error ? "text-hard" : "text-fg/90"}`}>{m.a}</p>
                </div>
              ))
            )}
            {busy ? <p className="font-mono text-xs text-faint">thinking…</p> : null}
          </div>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              ask(q);
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <label className="sr-only" htmlFor="assistant-q">
              Your question
            </label>
            <input id="assistant-q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="Ask a question…" className="min-w-0 flex-1 rounded-lg border border-line bg-bg/50 px-3 py-2 text-sm text-fg focus:border-lavender focus:outline-none" />
            <button type="submit" disabled={busy || !q.trim()} className="btn btn-primary !px-3 !py-2 disabled:opacity-50" aria-label="Send question">
              <SendIcon size={15} />
            </button>
          </form>
        </div>
      ) : null}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn btn-primary ml-auto flex !px-4 shadow-lg">
        <SparkIcon size={16} /> Ask about me
      </button>
    </div>
  );
}
