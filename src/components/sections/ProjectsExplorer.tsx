"use client";

import { useMemo, useState } from "react";
import type { Project, ProjectCategory } from "@/lib/content/schema";
import { ArchitectureFlow } from "../ui/ArchitectureFlow";
import { ArrowUpRight, ChevronDown, GitHubIcon, StarIcon } from "../ui/icons";

export type ProjectWithLive = Project & {
  live: { stars: number; forks: number; pushedAt: string; pushedLabel: string; language: string | null } | null;
};

const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  devops: "DevOps",
  cloud: "Cloud",
  observability: "Observability",
  security: "Security",
  ai: "AI & Data",
  web: "Web",
};

/** Each filter matches one or more categories ("DevOps & Cloud" matches both). */
const FILTERS: { id: string; label: string; match: ProjectCategory[] }[] = [
  { id: "all", label: "All", match: [] },
  { id: "devops", label: "DevOps & Cloud", match: ["devops", "cloud"] },
  { id: "observability", label: "Observability", match: ["observability"] },
  { id: "security", label: "Security", match: ["security"] },
  { id: "ai", label: "AI & Data", match: ["ai"] },
  { id: "web", label: "Web", match: ["web"] },
];
const matches = (p: Project, f: (typeof FILTERS)[number]) => f.id === "all" || p.categories.some((c) => f.match.includes(c));

function ProjectCard({ p, featured, owner }: { p: ProjectWithLive; featured: boolean; owner: string }) {
  const repoUrl = p.repo ? `https://github.com/${owner}/${p.repo}` : null;
  return (
    <article
      className={`glass card card-interactive group flex h-full flex-col p-6 sm:p-7 ${featured ? "lg:col-span-2" : ""}`}
      aria-labelledby={`proj-${p.id}`}
    >
      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-faint">
        <span>{p.categories.map((c) => CATEGORY_LABEL[c]).join(" · ")}</span>
        {p.live ? (
          <span className="ml-auto inline-flex items-center gap-3 normal-case tracking-normal">
            {p.live.stars > 0 ? (
              <span className="inline-flex items-center gap-1" title="GitHub stars">
                <StarIcon size={13} /> {p.live.stars}
              </span>
            ) : null}
            <span title={new Date(p.live.pushedAt).toUTCString()}>updated {p.live.pushedLabel}</span>
          </span>
        ) : null}
      </div>

      <h3 id={`proj-${p.id}`} className="mt-3 font-display text-2xl font-medium leading-tight text-fg">
        {p.title}
      </h3>
      {p.role ? <p className="mt-1 text-sm text-gold">{p.role}</p> : null}
      <p className="mt-3 text-[0.95rem] font-medium text-fg/90">{p.tagline}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{p.description}</p>

      <div className={featured ? "mt-5 grid gap-5 lg:grid-cols-2" : "mt-5"}>
        <div>
          {p.facts.length ? (
            <dl className="flex flex-wrap gap-2">
              {p.facts.map((f) => (
                <div key={f.label} className="rounded-lg border border-line bg-bg/40 px-3 py-2">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-faint">{f.label}</dt>
                  <dd className="font-mono text-sm text-fg">{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {featured && p.highlights.length ? (
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-2.5">
                  <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                  {h}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {featured && p.architecture ? <ArchitectureFlow architecture={p.architecture} compact /> : null}
      </div>

      {!featured && (p.architecture || p.highlights.length) ? (
        <details className="group/d mt-4 rounded-xl border border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
            Architecture & details
            <ChevronDown size={16} className="transition group-open/d:rotate-180" />
          </summary>
          <div className="space-y-4 px-4 pb-4">
            {p.highlights.length ? (
              <ul className="space-y-1.5 text-sm text-muted">
                {p.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}
            {p.architecture ? <ArchitectureFlow architecture={p.architecture} compact /> : null}
          </div>
        </details>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
      </div>

      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        {repoUrl ? (
          <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-4 !py-2 text-sm" aria-label={`${p.title} source code on GitHub`}>
            <GitHubIcon size={15} /> Source
          </a>
        ) : null}
        {p.links.live ? (
          <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !px-4 !py-2 text-sm" aria-label={`${p.title} live site`}>
            Live <ArrowUpRight size={15} />
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function ProjectsExplorer({ projects, owner }: { projects: ProjectWithLive[]; owner: string }) {
  const [filter, setFilter] = useState("all");
  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const visible = useMemo(() => projects.filter((p) => matches(p, active)), [active, projects]);
  const available = FILTERS.filter((f) => projects.some((p) => matches(p, f)));

  return (
    <div>
      <div role="group" aria-label="Filter projects" className="-mx-1 mb-8 flex flex-wrap gap-2">
        {available.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${filter === f.id ? "border-lavender bg-violet/15 text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg"}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {visible.map((p, i) => (
          <ProjectCard key={p.id} p={p} featured={filter === "all" && i === 0} owner={owner} />
        ))}
      </div>
    </div>
  );
}
