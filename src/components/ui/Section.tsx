import type { ReactNode } from "react";

export function Section({
  id,
  index,
  label,
  title,
  intro,
  children,
  className = "",
}: {
  id: string;
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 md:py-28 ${className}`}>
      <header className="mb-12 max-w-3xl" data-reveal>
        <p className="eyebrow mb-4 flex items-center gap-3">
          <span>{index}</span>
          <span aria-hidden className="h-px w-8 bg-gold/60" />
          <span>{label}</span>
        </p>
        <h2 id={`${id}-title`} className="font-display text-3xl font-medium leading-tight tracking-tight text-fg sm:text-4xl">
          {title}
        </h2>
        {intro ? <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
      </header>
      {children}
    </section>
  );
}

export function SourceBadge({ source, fetchedAt }: { source: "live" | "snapshot"; fetchedAt: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-faint" title={`Data fetched ${new Date(fetchedAt).toUTCString()}`}>
      <span aria-hidden className={`inline-block h-1.5 w-1.5 rounded-full ${source === "live" ? "bg-ok" : "bg-gold"}`} />
      {source === "live" ? "live" : "cached snapshot"}
    </span>
  );
}
