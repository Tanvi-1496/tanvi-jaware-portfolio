import { fetchJson, type FetchInit } from "./http.ts";

/**
 * "How this site ships": recent GitHub Actions runs of the portfolio's own repository.
 *
 * Uses the public REST endpoint `GET /repos/{owner}/{repo}/actions/runs`, which needs
 * no token for a public repository. Only run metadata is read (workflow name, status,
 * timing, commit message headline); logs and secrets are never touched.
 */

export type RunState = "success" | "failure" | "running" | "cancelled" | "skipped";

export interface PipelineRun {
  id: number;
  workflow: string;
  title: string;
  state: RunState;
  event: string;
  branch: string | null;
  sha: string;
  url: string;
  startedAt: string;
  durationSec: number | null;
}

export interface WorkflowSummary {
  workflow: string;
  last: PipelineRun;
  /** Share of completed runs (of those fetched) that succeeded, 0–1. */
  successRate: number | null;
  completed: number;
}

export interface PipelineData {
  fetchedAt: string;
  repo: string;
  workflows: WorkflowSummary[];
  recent: PipelineRun[];
}

interface RawRun {
  id: number;
  name?: string | null;
  display_title?: string | null;
  status?: string | null;
  conclusion?: string | null;
  event?: string | null;
  head_branch?: string | null;
  head_sha: string;
  html_url: string;
  run_started_at?: string | null;
  created_at: string;
  updated_at: string;
}

function state(r: RawRun): RunState {
  if (r.status !== "completed") return "running";
  switch (r.conclusion) {
    case "success":
      return "success";
    case "cancelled":
      return "cancelled";
    case "skipped":
    case "neutral":
      return "skipped";
    default:
      return "failure";
  }
}

export function normaliseRuns(raw: RawRun[], repo: string, now = new Date()): PipelineData {
  const runs: PipelineRun[] = raw
    // Only what ships the site: drop skipped runs (publish-update on unrelated issues),
    // Dependabot's own "dynamic" jobs, and CI on pull-request branches.
    .filter((r) => r.conclusion !== "skipped" && r.event !== "dynamic" && !String(r.event).startsWith("pull_request"))
    .map((r) => {
      const startedAt = r.run_started_at ?? r.created_at;
      const s = state(r);
      const duration = s === "running" ? null : Math.max(0, Math.round((Date.parse(r.updated_at) - Date.parse(startedAt)) / 1000));
      return {
        id: r.id,
        workflow: r.name ?? "workflow",
        // First line only, trimmed: commit messages can be long.
        title: (r.display_title ?? "").split("\n")[0].slice(0, 90),
        state: s,
        event: r.event ?? "unknown",
        branch: r.head_branch ?? null,
        sha: r.head_sha.slice(0, 7),
        url: r.html_url,
        startedAt,
        durationSec: duration,
      };
    })
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));

  const byWorkflow = new Map<string, PipelineRun[]>();
  for (const r of runs) byWorkflow.set(r.workflow, [...(byWorkflow.get(r.workflow) ?? []), r]);

  const workflows: WorkflowSummary[] = [...byWorkflow.entries()].map(([workflow, list]) => {
    const done = list.filter((r) => r.state === "success" || r.state === "failure");
    return {
      workflow,
      last: list[0],
      completed: done.length,
      successRate: done.length ? done.filter((r) => r.state === "success").length / done.length : null,
    };
  });

  return { fetchedAt: now.toISOString(), repo, workflows, recent: runs.slice(0, 8) };
}

export async function fetchPipeline(repo: string, opts: { token?: string; next?: FetchInit["next"] } = {}): Promise<PipelineData> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`invalid repo "${repo}"`);
  const json = await fetchJson<{ workflow_runs: RawRun[] }>(`https://api.github.com/repos/${repo}/actions/runs?per_page=40&exclude_pull_requests=true`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "tanvi-jaware-portfolio",
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    next: opts.next,
  });
  return normaliseRuns(json.workflow_runs ?? [], repo);
}
