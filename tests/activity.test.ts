import { describe, expect, it } from "vitest";
import { buildActivity } from "../src/lib/activity";

const now = Date.parse("2026-12-08T12:00:00Z");
const github = {
  fetchedAt: "",
  username: "Tanvi-1496",
  profile: { publicRepos: 1, followers: 0, avatarUrl: null },
  repos: [{ name: "fresh", url: "u", description: "New thing", language: null, stars: 0, forks: 0, topics: [], homepage: null, createdAt: "2026-12-05T00:00:00Z", pushedAt: "2026-12-06T00:00:00Z", updatedAt: "", isFork: false, isArchived: false }],
  events: [{ id: "gh-repo-fresh", kind: "create-repo" as const, repo: "fresh", title: "Created repository fresh", url: "u", createdAt: "2026-12-05T00:01:00Z" }],
  contributions: null,
};

describe("buildActivity", () => {
  it("de-duplicates a new repo seen in both events and the repo list", () => {
    const items = buildActivity({ github }, 10, now);
    const fresh = items.filter((i) => i.id === "gh-repo-fresh");
    expect(fresh).toHaveLength(1);
    expect(fresh[0].detail).toBe("New thing");
    expect(fresh[0].date).toBe("2026-12-05T00:00:00Z");
  });

  it("merges sources newest first and caps LeetCode entries", () => {
    const leetcode: any = {
      recent: Array.from({ length: 8 }, (_, i) => ({ title: `P${i}`, slug: `p${i}`, timestamp: now / 1000 - i * 3600 })),
    };
    const updates = [{ slug: "u1", title: "Post", date: "2026-12-07", source: "linkedin" as const, url: null, tags: [], body: "x" }];
    const items = buildActivity({ github, leetcode, updates }, 20, now);
    expect(items.filter((i) => i.source === "leetcode")).toHaveLength(4);
    const dates = items.map((i) => Date.parse(i.date));
    expect([...dates].sort((a, b) => b - a)).toEqual(dates);
  });
});
