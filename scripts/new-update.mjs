#!/usr/bin/env node
/**
 * Create a new update from the command line:
 *   npm run new:update -- --title "Spoke at DevOps Days" --source linkedin --url https://... --body "Short summary"
 * Writes content/updates/YYYY-MM-DD-<slug>.md. Commit and push; Vercel redeploys.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, arr) => {
    if (cur.startsWith("--")) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith("--") ? arr[i + 1] : "true"]);
    return acc;
  }, []),
);
if (!args.title) {
  console.error('Usage: npm run new:update -- --title "..." [--source linkedin] [--url https://...] [--date YYYY-MM-DD] [--tags "a,b"] [--body "..."]');
  process.exit(1);
}
const date = args.date ?? new Date().toISOString().slice(0, 10);
const slug = args.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "content", "updates", `${date}-${slug}.md`);
const yaml = (s) => JSON.stringify(String(s));
const fm = [
  "---",
  `title: ${yaml(args.title)}`,
  `date: ${yaml(date)}`,
  `source: ${args.source ?? "linkedin"}`,
  `url: ${args.url ? yaml(args.url) : "null"}`,
  `tags: ${JSON.stringify((args.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean))}`,
  "---",
  args.body ?? "",
  "",
].join("\n");
fs.writeFileSync(file, fm);
console.log(`✔ Created ${path.relative(root, file)}`);
