import type { Project } from "@/lib/content/schema";

/** Renders a project's architecture as labelled lanes of connected nodes. */
export function ArchitectureFlow({ architecture, compact = false }: { architecture: NonNullable<Project["architecture"]>; compact?: boolean }) {
  return (
    <figure className="rounded-xl border border-line bg-bg/40 p-4">
      <figcaption className="mb-3 font-mono text-[11px] uppercase tracking-wider text-faint">{architecture.caption}</figcaption>
      <div className="space-y-3">
        {architecture.lanes.map((lane) => (
          <div key={lane.label} className={compact ? "" : "sm:grid sm:grid-cols-[88px_1fr] sm:items-start sm:gap-3"}>
            <p className={`font-mono text-[11px] text-gold ${compact ? "mb-1.5" : "mb-1.5 sm:mb-0 sm:pt-1.5"}`}>{lane.label}</p>
            <ol className="flex flex-wrap items-center gap-y-2" aria-label={`${lane.label} flow`}>
              {lane.nodes.map((n, i) => (
                <li key={n} className="flex items-center">
                  {i > 0 ? (
                    <svg aria-hidden width="22" height="10" viewBox="0 0 22 10" className="mx-1 shrink-0 text-gold/70">
                      <path d="M0 5h18M14 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  ) : null}
                  <span className="rounded-md border border-line-strong bg-surface-solid px-2.5 py-1 font-mono text-[11.5px] text-fg">{n}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </figure>
  );
}
