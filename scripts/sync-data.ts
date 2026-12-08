/**
 * Refreshes the committed data snapshots (data/github.json, data/leetcode.json, data/pipeline.json).
 *
 * Run by .github/workflows/sync-data.yml every 6 hours, and locally with
 * `npm run sync:data`. The site serves live data first (ISR, hourly) and falls
 * back to these snapshots if an upstream is down, so a failed source keeps its
 * previous snapshot instead of being overwritten.
 *
 * Env: GITHUB_TOKEN (optional), SYNC_STRICT=1 to exit non-zero when a source fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchGitHub } from "../src/lib/integrations/github.ts";
import { fetchLeetCode } from "../src/lib/integrations/leetcode.ts";
import { fetchPipeline } from "../src/lib/integrations/pipeline.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(fs.readFileSync(path.join(root, "content/site.json"), "utf8"));
const dataDir = path.join(root, "data");

function write(file: string, value: unknown) {
  const target = path.join(dataDir, file);
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + "\n");
  console.log(`✔ wrote data/${file}`);
}

/** Avoid noisy commits: ignore fetchedAt when comparing with the previous snapshot. */
function changed(file: string, next: Record<string, unknown>) {
  try {
    const prev = JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
    const strip = ({ fetchedAt, ...rest }: Record<string, unknown>) => JSON.stringify(rest);
    return strip(prev) !== strip(next);
  } catch {
    return true;
  }
}

let failures = 0;

try {
  const gh = await fetchGitHub(site.socials.github.username, {
    token: process.env.GITHUB_TOKEN || undefined,
    excludeRepos: site.github.excludeRepos,
    includeForks: site.github.includeForks,
  });
  if (changed("github.json", gh as unknown as Record<string, unknown>)) write("github.json", gh);
  else console.log("• github.json unchanged");
  console.log(`  ${gh.repos.length} public repos, ${gh.events.length} events, contributions: ${gh.contributions ? gh.contributions.total : "n/a"}`);
} catch (err) {
  failures++;
  console.error(`✖ GitHub sync failed, keeping previous snapshot: ${(err as Error).message}`);
}

try {
  const lc = await fetchLeetCode(site.socials.leetcode.username);
  if (changed("leetcode.json", lc as unknown as Record<string, unknown>)) write("leetcode.json", lc);
  else console.log("• leetcode.json unchanged");
  console.log(`  ${lc.solved.all} solved (E${lc.solved.easy} / M${lc.solved.medium} / H${lc.solved.hard})`);
} catch (err) {
  failures++;
  console.error(`✖ LeetCode sync failed, keeping previous snapshot: ${(err as Error).message}`);
}

try {
  const pl = await fetchPipeline(site.github.sourceRepo, { token: process.env.GITHUB_TOKEN || undefined });
  // The sync run itself is in progress while this executes; leave it out of the snapshot.
  pl.recent = pl.recent.filter((r) => r.state !== "running");
  if (changed("pipeline.json", pl as unknown as Record<string, unknown>)) write("pipeline.json", pl);
  else console.log("• pipeline.json unchanged");
  console.log(`  ${pl.workflows.length} workflows, ${pl.recent.length} recent runs`);
} catch (err) {
  failures++;
  console.error(`✖ Pipeline sync failed, keeping previous snapshot: ${(err as Error).message}`);
}

if (failures && process.env.SYNC_STRICT === "1") process.exit(1);
