import type { PipelineData, PipelineRun, RunState } from "@/lib/integrations/pipeline";
import { timeAgo } from "@/lib/format";
import { SourceBadge } from "../ui/Section";
import { ArrowUpRight, GitHubIcon } from "../ui/icons";

/** Stages of this site's own delivery pipeline, mapped to the workflow that runs each. */
const STAGES: { name: string; detail: string; workflow?: string; external?: string }[] = [
  { name: "Commit", detail: "push to main, or an issue-form update" },
  { name: "CI", detail: "typecheck · unit tests · build · npm audit · gitleaks", workflow: "CI" },
  { name: "Deploy", detail: "Vercel builds every push; previews for PRs", external: "Vercel" },
  { name: "Smoke test", detail: "pages, APIs and security headers on the live URL", workflow: "Post-deploy smoke test" },
  { name: "Sync", detail: "GitHub, LeetCode & pipeline snapshots, every 6 h", workflow: "Sync live data" },
  { name: "Link check", detail: "every link on the site, weekly", workflow: "Link check" },
];

const STATE_LABEL: Record<RunState, string> = {
  success: "passed",
  failure: "failed",
  running: "running",
  cancelled: "cancelled",
  skipped: "skipped",
};

function StateMark({ state }: { state: RunState }) {
  // Shape + text label, never colour alone.
  const cls = state === "success" ? "text-ok" : state === "failure" ? "text-bad" : state === "running" ? "text-gold" : "text-faint";
  const glyph = state === "success" ? "✓" : state === "failure" ? "✕" : state === "running" ? "◌" : "–";
  return (
    <span className={`inline-flex items-center gap-1 font-mono text-[11px] ${cls}`}>
      <span aria-hidden>{glyph}</span>
      {STATE_LABEL[state]}
    </span>
  );
}

function duration(sec: number | null) {
  if (sec == null) return "";
  return sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}

export function PipelinePanel({ data, source }: { data: PipelineData; source: "live" | "snapshot" }) {
  const last = new Map(data.workflows.map((w) => [w.workflow, w]));
  const repoUrl = `https://github.com/${data.repo}`;

  return (
    <article className="glass card p-6" aria-labelledby="pipeline-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id="pipeline-title" className="font-display text-xl font-medium text-fg">
            How this site ships
          </h3>
          <p className="mt-1 text-sm text-muted">This portfolio runs on the same kind of pipeline I build: these are its real GitHub Actions runs.</p>
        </div>
        <div className="flex items-center gap-4">
          <SourceBadge source={source} fetchedAt={data.fetchedAt} />
          <a href={`${repoUrl}/actions`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-lavender hover:text-fg">
            <GitHubIcon size={14} /> Actions <ArrowUpRight size={13} />
          </a>
        </div>
      </header>

      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6" aria-label="Delivery pipeline stages">
        {STAGES.map((s, i) => {
          const w = s.workflow ? last.get(s.workflow) : undefined;
          return (
            <li key={s.name} className="relative rounded-xl border border-line bg-bg/40 p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-faint">
                {String(i + 1).padStart(2, "0")} · {s.name}
              </p>
              <p className="mt-1.5 text-xs leading-snug text-muted">{s.detail}</p>
              <div className="mt-2 min-h-4">
                {w ? (
                  <a href={w.last.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline" title={`${s.workflow}: last run ${new Date(w.last.startedAt).toUTCString()}`}>
                    <StateMark state={w.last.state} />
                    <span className="font-mono text-[11px] text-faint">{timeAgo(w.last.startedAt)}</span>
                  </a>
                ) : s.external ? (
                  <span className="font-mono text-[11px] text-faint">via {s.external}</span>
                ) : s.workflow ? (
                  <span className="font-mono text-[11px] text-faint">no runs yet</span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {data.recent.length ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">Most recent workflow runs</caption>
            <thead>
              <tr className="font-mono text-[10px] uppercase tracking-wider text-faint">
                <th className="py-2 pr-3 font-normal">Status</th>
                <th className="py-2 pr-3 font-normal">Workflow</th>
                <th className="py-2 pr-3 font-normal">Change</th>
                <th className="py-2 pr-3 font-normal">Took</th>
                <th className="py-2 font-normal">When</th>
              </tr>
            </thead>
            <tbody>
              {data.recent.slice(0, 6).map((r: PipelineRun) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-2 pr-3">
                    <StateMark state={r.state} />
                  </td>
                  <td className="py-2 pr-3 text-fg">{r.workflow}</td>
                  <td className="max-w-[18rem] truncate py-2 pr-3 text-muted">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
                      <span className="font-mono text-[11px] text-faint">{r.sha}</span> {r.title}
                    </a>
                  </td>
                  <td className="py-2 pr-3 font-mono text-[11px] text-faint">{duration(r.durationSec)}</td>
                  <td className="py-2 font-mono text-[11px] text-faint">{timeAgo(r.startedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 text-sm text-faint">Run history appears after the first sync.</p>
      )}
    </article>
  );
}
