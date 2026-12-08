import { projects, site } from "@/lib/content";
import type { GitHubData } from "@/lib/integrations/github";
import { formatDate, timeAgo } from "@/lib/format";
import { Section, SourceBadge } from "../ui/Section";
import { ArrowUpRight, ForkIcon, RepoIcon, StarIcon } from "../ui/icons";
import { ProjectsExplorer, type ProjectWithLive } from "./ProjectsExplorer";

const LANG_COLOURS: Record<string, string> = {
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  HCL: "#844FBA",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  Kotlin: "#A97BFF",
  "Jupyter Notebook": "#DA5B0B",
};

export function Projects({ github, source }: { github: GitHubData; source: "live" | "snapshot" }) {
  const byName = new Map(github.repos.map((r) => [r.name.toLowerCase(), r]));
  const curated: ProjectWithLive[] = projects.map((p) => {
    const r = p.repo ? byName.get(p.repo.toLowerCase()) : undefined;
    return {
      ...p,
      live: r ? { stars: r.stars, forks: r.forks, pushedAt: r.pushedAt, pushedLabel: timeAgo(r.pushedAt), language: r.language } : null,
    };
  });
  // Featured first, keeping the order from content/projects.json.
  curated.sort((a, b) => Number(b.featured) - Number(a.featured));

  const curatedRepos = new Set(projects.map((p) => p.repo?.toLowerCase()).filter(Boolean));
  const others = github.repos.filter((r) => !curatedRepos.has(r.name.toLowerCase()) && !r.isArchived);
  const newCutoff = Date.now() - site.github.newRepoDays * 86400_000;

  return (
    <Section
      id="projects"
      index="04"
      label="Projects"
      title="Selected work"
      intro="Infrastructure, observability, security and AI projects, each with the architecture behind it. Every public repository I publish appears below automatically."
    >
      <ProjectsExplorer projects={curated} owner={site.socials.github.username} />

      <div className="mt-16" data-reveal>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-medium text-fg">More on GitHub</h3>
            <p className="mt-1 text-sm text-muted">Synced from the GitHub API. New public repositories appear here on their own.</p>
          </div>
          <SourceBadge source={source} fetchedAt={github.fetchedAt} />
        </div>

        {others.length ? (
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {others.map((r) => {
              const isNew = !github.seed && Date.parse(r.createdAt) >= newCutoff;
              return (
                <li key={r.name} className="bg-surface-solid/95 transition hover:bg-surface-hover">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-fg">
                        <RepoIcon size={15} className="shrink-0 text-faint" />
                        <span className="truncate">{r.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {isNew ? <span className="rounded-full bg-gold-soft px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold">New</span> : null}
                        <ArrowUpRight size={14} className="text-faint" />
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{r.description ?? "No description yet."}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 font-mono text-[11px] text-faint">
                      {r.language ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: LANG_COLOURS[r.language] ?? "var(--lavender)" }} />
                          {r.language}
                        </span>
                      ) : null}
                      {r.stars > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <StarIcon size={12} /> {r.stars}
                        </span>
                      ) : null}
                      {r.forks > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <ForkIcon size={12} /> {r.forks}
                        </span>
                      ) : null}
                      <span title={formatDate(r.pushedAt)}>updated {timeAgo(r.pushedAt)}</span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted">All public repositories are featured above.</p>
        )}
      </div>
    </Section>
  );
}
