import type { GitHubData } from "./integrations/github.ts";
import type { LeetCodeData } from "./integrations/leetcode.ts";
import type { Update } from "./content/schema.ts";

export type ActivitySource = "github" | "leetcode" | "linkedin" | "achievement" | "project" | "certification" | "portfolio" | "talk" | "other";

export interface ActivityItem {
  id: string;
  source: ActivitySource;
  title: string;
  detail?: string;
  url: string | null;
  date: string; // ISO
}

/**
 * Merges every source into one reverse-chronological, de-duplicated feed.
 * De-duplication rules:
 *  - identical ids collapse (e.g. "Created repo X" from both events and the repo list)
 *  - LeetCode accepted submissions of the same problem keep only the latest
 */
export function buildActivity(
  input: { github?: GitHubData; leetcode?: LeetCodeData; updates?: Update[]; newRepoDays?: number; maxLeetCode?: number },
  limit = 14,
  now = Date.now(),
): ActivityItem[] {
  const items: ActivityItem[] = [];

  for (const u of input.updates ?? []) {
    items.push({
      id: `update-${u.slug}`,
      source: u.source,
      title: u.title,
      detail: u.body.length > 160 ? `${u.body.slice(0, 157).trimEnd()}…` : u.body,
      url: u.url,
      date: `${u.date}T12:00:00Z`,
    });
  }

  const gh = input.github;
  if (gh) {
    for (const e of gh.events) {
      items.push({ id: e.id, source: "github", title: e.title, url: e.url, date: e.createdAt });
    }
    // New repositories, even if they fell out of the 90-day event window.
    if (!gh.seed) {
      const windowMs = (input.newRepoDays ?? 30) * 86400_000;
      for (const r of gh.repos) {
        if (now - Date.parse(r.createdAt) <= windowMs) {
          items.push({ id: `gh-repo-${r.name}`, source: "github", title: `Created repository ${r.name}`, detail: r.description ?? undefined, url: r.url, date: r.createdAt });
        }
      }
    }
  }

  const lc = input.leetcode;
  if (lc) {
    const seen = new Set<string>();
    for (const s of lc.recent) {
      // Cap LeetCode so one source can't crowd out the rest of the feed.
      if (seen.size >= (input.maxLeetCode ?? 4)) break;
      if (seen.has(s.slug)) continue;
      seen.add(s.slug);
      items.push({
        id: `lc-${s.slug}`,
        source: "leetcode",
        title: `Solved “${s.title}” on LeetCode`,
        url: `https://leetcode.com/problems/${s.slug}/`,
        date: new Date(s.timestamp * 1000).toISOString(),
      });
    }
  }

  const byId = new Map<string, ActivityItem>();
  for (const it of items) {
    const prev = byId.get(it.id);
    if (!prev) {
      byId.set(it.id, it);
    } else {
      // Same entity from two sources: keep the earliest date and any description.
      byId.set(it.id, { ...prev, detail: prev.detail ?? it.detail, date: Date.parse(it.date) < Date.parse(prev.date) ? it.date : prev.date });
    }
  }

  return [...byId.values()]
    .filter((i) => Number.isFinite(Date.parse(i.date)) && Date.parse(i.date) <= now + 86400_000)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, limit);
}
