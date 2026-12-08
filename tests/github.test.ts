import { describe, expect, it } from "vitest";
import { normaliseEvents, normaliseRepos } from "../src/lib/integrations/github";

const repo = (over: Record<string, unknown> = {}) => ({
  name: "demo",
  html_url: "https://github.com/Tanvi-1496/demo",
  description: "d",
  language: "Python",
  stargazers_count: 1,
  forks_count: 0,
  homepage: "",
  created_at: "2026-01-01T00:00:00Z",
  pushed_at: "2026-02-01T00:00:00Z",
  updated_at: "2026-02-01T00:00:00Z",
  fork: false,
  archived: false,
  private: false,
  visibility: "public",
  ...over,
});

describe("normaliseRepos", () => {
  it("never exposes private or internal repositories", () => {
    const out = normaliseRepos([repo(), repo({ name: "secret", private: true }), repo({ name: "internal", visibility: "internal" })] as any);
    expect(out.map((r) => r.name)).toEqual(["demo"]);
  });

  it("excludes forks and configured repos, sorts by last push", () => {
    const out = normaliseRepos(
      [repo({ name: "old", pushed_at: "2025-01-01T00:00:00Z" }), repo({ name: "fork", fork: true }), repo({ name: "Tanvi-1496" }), repo({ name: "new", pushed_at: "2026-06-01T00:00:00Z" })] as any,
      { excludeRepos: ["tanvi-1496"] },
    );
    expect(out.map((r) => r.name)).toEqual(["new", "old"]);
    expect(out[0].homepage).toBeNull();
  });
});

describe("normaliseEvents", () => {
  const ev = (type: string, payload: Record<string, unknown>, at = "2026-12-01T10:00:00Z", repoName = "Tanvi-1496/demo") => ({
    id: Math.random().toString(36),
    type,
    public: true,
    created_at: at,
    repo: { name: repoName },
    payload,
  });

  it("collapses same-day pushes to one repo", () => {
    const out = normaliseEvents([ev("PushEvent", { size: 2 }), ev("PushEvent", { size: 3 }, "2026-12-01T18:00:00Z")] as any, "Tanvi-1496");
    expect(out).toHaveLength(1);
    expect(out[0].title).toBe("Pushed 5 commits to demo");
  });

  it("reports new repositories and drops noise and other people's repos", () => {
    const out = normaliseEvents(
      [ev("CreateEvent", { ref_type: "repository" }), ev("WatchEvent", {}), ev("PushEvent", { size: 1 }, undefined, "someone/else")] as any,
      "Tanvi-1496",
    );
    expect(out.map((e) => e.kind)).toEqual(["create-repo"]);
    expect(out[0].id).toBe("gh-repo-demo");
  });
});
