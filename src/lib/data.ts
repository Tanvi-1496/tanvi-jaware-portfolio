import "server-only";
import githubSnapshot from "@data/github.json";
import leetcodeSnapshot from "@data/leetcode.json";
import pipelineSnapshot from "@data/pipeline.json";
import { fetchGitHub, type GitHubData } from "./integrations/github.ts";
import { fetchLeetCode, type LeetCodeData } from "./integrations/leetcode.ts";
import { fetchPipeline, type PipelineData } from "./integrations/pipeline.ts";
import { site } from "./content";

/**
 * Live-first data access with graceful degradation.
 *
 *   live API (cached by ISR, revalidated hourly)
 *        └─ on any failure → committed snapshot in /data (refreshed by GitHub Actions)
 *
 * Callers receive `{ data, source }` so the UI can say honestly where numbers came from.
 */
export type Sourced<T> = { data: T; source: "live" | "snapshot" };

export const REVALIDATE_SECONDS = 3600;

export async function getGitHub(): Promise<Sourced<GitHubData>> {
  try {
    const data = await fetchGitHub(site.socials.github.username, {
      token: process.env.GITHUB_TOKEN || undefined,
      excludeRepos: site.github.excludeRepos,
      includeForks: site.github.includeForks,
      revalidate: REVALIDATE_SECONDS,
    });
    // Contribution calendar needs a token; fall back to the snapshot's calendar.
    if (!data.contributions && (githubSnapshot as GitHubData).contributions) {
      data.contributions = (githubSnapshot as GitHubData).contributions;
    }
    return { data, source: "live" };
  } catch (err) {
    console.warn(`[github] live fetch failed, serving snapshot: ${(err as Error).message}`);
    return { data: githubSnapshot as GitHubData, source: "snapshot" };
  }
}

export async function getLeetCode(): Promise<Sourced<LeetCodeData>> {
  try {
    const data = await fetchLeetCode(site.socials.leetcode.username, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ["leetcode"] },
    });
    return { data, source: "live" };
  } catch (err) {
    console.warn(`[leetcode] live fetch failed, serving snapshot: ${(err as Error).message}`);
    return { data: leetcodeSnapshot as LeetCodeData, source: "snapshot" };
  }
}

export async function getPipeline(): Promise<Sourced<PipelineData>> {
  try {
    const data = await fetchPipeline(site.github.sourceRepo, {
      token: process.env.GITHUB_TOKEN || undefined,
      next: { revalidate: REVALIDATE_SECONDS, tags: ["pipeline"] },
    });
    return { data, source: "live" };
  } catch (err) {
    console.warn(`[pipeline] live fetch failed, serving snapshot: ${(err as Error).message}`);
    return { data: pipelineSnapshot as PipelineData, source: "snapshot" };
  }
}
