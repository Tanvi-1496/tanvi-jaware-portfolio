import type { GitHubData } from "@/lib/integrations/github";
import { nf, timeAgo } from "@/lib/format";
import { SourceBadge } from "../ui/Section";
import { ArrowUpRight, GitHubIcon } from "../ui/icons";
import { Heatmap } from "./Heatmap";

export function GitHubPanel({ data, source }: { data: GitHubData; source: "live" | "snapshot" }) {
  const stars = data.repos.reduce((s, r) => s + r.stars, 0);
  const langCounts = new Map<string, number>();
  for (const r of data.repos) if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
  const langs = [...langCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxLang = langs[0]?.[1] ?? 1;

  const stats = [
    { label: "Public repos", value: nf.format(data.profile.publicRepos) },
    data.seed ? { label: "Languages", value: "syncing" } : { label: "Stars earned", value: nf.format(stars) },
    data.contributions
      ? { label: "Contributions, 12 mo", value: nf.format(data.contributions.total) }
      : { label: "Last push", value: data.repos[0] ? timeAgo(data.repos[0].pushedAt) : "n/a" },
  ];

  return (
    <article className="glass card flex h-full flex-col p-6" aria-labelledby="gh-panel-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="gh-panel-title" className="flex items-center gap-2.5 font-display text-xl font-medium text-fg">
          <GitHubIcon size={20} /> GitHub
        </h3>
        <div className="flex items-center gap-4">
          <SourceBadge source={source} fetchedAt={data.fetchedAt} />
          <a href={`https://github.com/${data.username}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-lavender hover:text-fg">
            @{data.username} <ArrowUpRight size={13} />
          </a>
        </div>
      </header>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-bg/40 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-faint">{s.label}</dt>
            <dd className="mt-1 font-display text-2xl font-medium text-fg">{s.value}</dd>
          </div>
        ))}
      </dl>

      {data.contributions ? (
        <div className="mt-6">
          <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-faint">Contribution activity</p>
          <Heatmap weeks={data.contributions.weeks.slice(-53)} unit="contributions" label="GitHub contributions" />
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {langs.length ? (
          <div>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-faint">Primary languages, by repo</p>
            <ul className="space-y-2.5">
              {langs.map(([name, count]) => (
                <li key={name} className="text-sm">
                  <div className="flex justify-between">
                    <span className="text-fg">{name}</span>
                    <span className="font-mono text-xs text-muted">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-line" aria-hidden>
                    <div className="h-full rounded-full bg-lavender/80" style={{ width: `${(count / maxLang) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className={langs.length ? "" : "sm:col-span-2"}>
          <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-faint">{data.events.length ? "Recent activity" : "Recently updated"}</p>
          <ul className="space-y-2.5 text-sm">
            {(data.events.length
              ? data.events.slice(0, 5).map((e) => ({ key: e.id, title: e.title, url: e.url, at: e.createdAt }))
              : data.repos.slice(0, 5).map((r) => ({ key: r.name, title: r.name, url: r.url, at: r.pushedAt }))
            ).map((e) => (
              <li key={e.key} className="flex items-baseline justify-between gap-3">
                <a href={e.url} target="_blank" rel="noopener noreferrer" className="truncate text-fg/90 hover:text-lavender">
                  {e.title}
                </a>
                <span className="shrink-0 font-mono text-[11px] text-faint">{timeAgo(e.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
