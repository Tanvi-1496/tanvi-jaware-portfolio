import { getGitHub, getLeetCode } from "@/lib/data";
import { buildActivity } from "@/lib/activity";
import { site, updates } from "@/lib/content";
import { CACHE_PUBLIC, json } from "@/lib/api";

export const revalidate = 3600;

/** Unified, de-duplicated activity feed across GitHub, LeetCode and published updates. */
export async function GET() {
  const [gh, lc] = await Promise.all([getGitHub(), getLeetCode()]);
  const items = buildActivity({ github: gh.data, leetcode: lc.data, updates, newRepoDays: site.github.newRepoDays }, 30);
  return json({ sources: { github: gh.source, leetcode: lc.source }, items }, { cache: CACHE_PUBLIC });
}
