import { describe, expect, it } from "vitest";
import { normaliseRuns } from "../src/lib/integrations/pipeline";

const run = (over: Record<string, unknown> = {}) => ({
  id: 1,
  name: "CI",
  display_title: "feat: something\n\nbody text",
  status: "completed",
  conclusion: "success",
  event: "push",
  head_branch: "main",
  head_sha: "0123456789abcdef",
  html_url: "https://github.com/o/r/actions/runs/1",
  run_started_at: "2026-12-08T10:00:00Z",
  created_at: "2026-12-08T10:00:00Z",
  updated_at: "2026-12-08T10:01:30Z",
  ...over,
});

describe("normaliseRuns", () => {
  it("maps states, durations and first-line titles", () => {
    const d = normaliseRuns([run(), run({ id: 2, status: "in_progress", conclusion: null, run_started_at: "2026-12-08T11:00:00Z" })], "o/r");
    expect(d.recent[0].state).toBe("running");
    expect(d.recent[0].durationSec).toBeNull();
    expect(d.recent[1]).toMatchObject({ state: "success", durationSec: 90, sha: "0123456", title: "feat: something" });
  });

  it("drops skipped, Dependabot and pull-request runs and summarises per workflow", () => {
    const d = normaliseRuns(
      [
        run({ id: 1 }),
        run({ id: 2, conclusion: "failure", run_started_at: "2026-12-07T10:00:00Z" }),
        run({ id: 3, name: "Publish update", conclusion: "skipped" }),
        run({ id: 4, name: "npm_and_yarn in /", event: "dynamic" }),
        run({ id: 5, event: "pull_request", head_branch: "dependabot/x" }),
      ],
      "o/r",
    );
    expect(d.workflows).toHaveLength(1);
    expect(d.workflows[0]).toMatchObject({ workflow: "CI", completed: 2, successRate: 0.5 });
    expect(d.workflows[0].last.id).toBe(1);
  });
});
