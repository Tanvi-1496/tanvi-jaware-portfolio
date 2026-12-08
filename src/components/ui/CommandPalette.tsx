"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

export type PaletteItem = {
  id: string;
  label: string;
  group: "Go to" | "Projects" | "Links" | "Actions";
  hint?: string;
  /** In-page anchor (#id), site path (/resume) or external URL. Omit for built-in actions. */
  href?: string;
  action?: "theme" | "copy-email";
  keywords?: string;
};

const GROUPS: PaletteItem["group"][] = ["Go to", "Projects", "Links", "Actions"];

function score(item: PaletteItem, q: string) {
  if (!q) return 1;
  const hay = `${item.label} ${item.hint ?? ""} ${item.keywords ?? ""}`.toLowerCase();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.every((t) => hay.includes(t))) return 0;
  return item.label.toLowerCase().startsWith(terms[0]) ? 2 : 1;
}

/**
 * Keyboard-first navigation: Ctrl/⌘ + K (or "/") opens a searchable list of sections,
 * projects, profiles and actions. Accessible combobox + listbox pattern.
 */
export function CommandPalette({ items, email }: { items: PaletteItem[]; email: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const listId = useId();

  const results = useMemo(() => {
    const scored = items.map((it) => ({ it, s: score(it, q) })).filter((x) => x.s > 0);
    scored.sort((a, b) => b.s - a.s || GROUPS.indexOf(a.it.group) - GROUPS.indexOf(b.it.group));
    return scored.map((x) => x.it);
  }, [items, q]);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setActive(0);
    restoreRef.current?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        restoreRef.current = document.activeElement as HTMLElement | null;
        setOpen((o) => !o);
      }
    };
    const onOpen = () => {
      restoreRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-palette", onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function run(item: PaletteItem) {
    if (item.action === "theme") {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
      close();
      return;
    }
    if (item.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(email);
        setToast("E-mail address copied");
      } catch {
        setToast(email);
      }
      close();
      return;
    }
    const href = item.href ?? "#top";
    setOpen(false);
    setQ("");
    if (href.startsWith("#")) {
      const el = document.querySelector(href) ?? document.querySelector("#projects");
      el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", href);
    } else if (/^https?:/.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else {
      window.location.assign(href);
    }
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[active]) run(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  }

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  let lastGroup = "";
  return (
    <>
      {toast ? (
        <div role="status" className="no-print fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-line bg-surface-solid px-4 py-2 text-sm text-fg shadow-lg">
          {toast}
        </div>
      ) : null}
      {open ? (
        <div className="no-print fixed inset-0 z-[65] flex items-start justify-center bg-bg/60 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div role="dialog" aria-modal="true" aria-label="Command palette" className="w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-surface-solid shadow-2xl">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <span aria-hidden className="font-mono text-sm text-gold">›</span>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onInputKey}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
                aria-autocomplete="list"
                placeholder="Jump to a section, project or profile…"
                className="h-14 w-full bg-transparent text-base text-fg outline-none placeholder:text-faint"
              />
              <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint sm:inline">Esc</kbd>
            </div>
            <ul id={listId} role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 ? <li className="px-3 py-6 text-center text-sm text-faint">No matches for “{q}”</li> : null}
              {results.map((it, i) => {
                const header = it.group !== lastGroup ? it.group : null;
                lastGroup = it.group;
                return (
                  <li key={it.id} role="presentation">
                    {header && !q ? <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-wider text-faint">{header}</p> : null}
                    <div
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={() => run(it)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm ${i === active ? "bg-surface-hover text-fg ring-1 ring-line-strong" : "text-muted"}`}
                    >
                      <span className="truncate">{it.label}</span>
                      {it.hint ? <span className="shrink-0 font-mono text-[11px] text-faint">{it.hint}</span> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="flex gap-4 border-t border-line px-4 py-2 font-mono text-[10px] text-faint">
              <span>↑↓ move</span>
              <span>↵ open</span>
              <span>esc close</span>
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function PaletteButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
      className="hidden h-9 items-center gap-2 rounded-full border border-line px-3 text-xs text-muted transition hover:border-line-strong hover:text-fg md:inline-flex"
      aria-label="Open command palette (Ctrl+K)"
      title="Search the site (Ctrl+K)"
    >
      <span>Search</span>
      <kbd className="rounded border border-line px-1 font-mono text-[10px]">Ctrl K</kbd>
    </button>
  );
}
