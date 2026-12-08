import type { LeetCodeData } from "@/lib/integrations/leetcode";
import { nf, timeAgo } from "@/lib/format";
import { SourceBadge } from "../ui/Section";
import { ArrowUpRight, LeetCodeIcon } from "../ui/icons";
import { Heatmap, lastWeeks } from "./Heatmap";

const DIFFS = [
  { key: "easy", label: "Easy", color: "var(--easy)" },
  { key: "medium", label: "Medium", color: "var(--medium)" },
  { key: "hard", label: "Hard", color: "var(--hard)" },
] as const;

export function LeetCodePanel({ data, source, profileUrl }: { data: LeetCodeData; source: "live" | "snapshot"; profileUrl: string }) {
  const meta = [
    data.acceptanceRate != null ? { label: "Acceptance", value: `${data.acceptanceRate}%` } : null,
    data.streak != null ? { label: "Longest streak", value: `${data.streak} d` } : null,
    data.activeDays != null ? { label: "Active days", value: nf.format(data.activeDays) } : null,
    data.ranking ? { label: "Global rank", value: nf.format(data.ranking) } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article className="glass card flex h-full flex-col p-6" aria-labelledby="lc-panel-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="lc-panel-title" className="flex items-center gap-2.5 font-display text-xl font-medium text-fg">
          <LeetCodeIcon size={18} /> LeetCode
        </h3>
        <div className="flex items-center gap-4">
          <SourceBadge source={source} fetchedAt={data.fetchedAt} />
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-lavender hover:text-fg">
            {data.username} <ArrowUpRight size={13} />
          </a>
        </div>
      </header>

      <div className="mt-6 flex items-end gap-3">
        <p className="font-display text-6xl font-medium leading-none tracking-tight text-fg">{nf.format(data.solved.all)}</p>
        <p className="pb-1 text-sm text-muted">
          problems solved
          <span className="block font-mono text-[11px] text-faint">of {nf.format(data.totals.all)}</span>
        </p>
      </div>

      <ul className="mt-6 space-y-3.5" aria-label="Solved by difficulty">
        {DIFFS.map((d) => {
          const solved = data.solved[d.key];
          const total = data.totals[d.key] || 1;
          return (
            <li key={d.key}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="flex items-center gap-2 text-fg">
                  <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                  {d.label}
                </span>
                <span className="font-mono text-xs text-muted">
                  <span className="text-fg">{solved}</span> / {nf.format(total)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-line" aria-hidden>
                <div className="h-full rounded-full" style={{ width: `${Math.max(1.5, (solved / total) * 100)}%`, background: d.color }} />
              </div>
            </li>
          );
        })}
      </ul>

      {meta.length ? (
        <dl className="mt-6 grid grid-cols-2 gap-3">
          {meta.map((m) => (
            <div key={m.label} className="rounded-xl border border-line bg-bg/40 p-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-faint">{m.label}</dt>
              <dd className="mt-0.5 font-mono text-base text-fg">{m.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {Object.keys(data.calendar).length ? (
        <div className="mt-6">
          <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-faint">Submissions, last 26 weeks</p>
          <Heatmap weeks={lastWeeks(data.calendar, 26)} unit="submissions" label="LeetCode submissions" />
        </div>
      ) : null}

      {data.recent.length ? (
        <div className="mt-6">
          <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-faint">Recently solved</p>
          <ul className="space-y-2 text-sm">
            {data.recent.slice(0, 4).map((r) => (
              <li key={`${r.slug}-${r.timestamp}`} className="flex items-baseline justify-between gap-3">
                <a href={`https://leetcode.com/problems/${r.slug}/`} target="_blank" rel="noopener noreferrer" className="truncate text-fg/90 hover:text-lavender">
                  {r.title}
                </a>
                <span className="shrink-0 font-mono text-[11px] text-faint">{timeAgo(new Date(r.timestamp * 1000).toISOString())}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
