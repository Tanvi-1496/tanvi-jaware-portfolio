#!/usr/bin/env node
/**
 * Compiles content/updates/*.md (front matter + body) into data/updates.json.
 * Runs automatically before `dev` and `build`. Full schema validation happens
 * when the app imports the JSON (src/lib/content), so invalid content fails CI.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "content", "updates");
const out = path.join(root, "data", "updates.json");

const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort() : [];
const errors = [];
const updates = files.map((file) => {
  const raw = fs.readFileSync(path.join(dir, file), "utf8");
  const { data, content } = matter(raw);
  const slug = file.replace(/\.md$/, "");
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? "");
  if (!data.title) errors.push(`${file}: missing "title"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push(`${file}: "date" must be YYYY-MM-DD`);
  return {
    slug,
    title: String(data.title ?? ""),
    date,
    source: String(data.source ?? "other"),
    url: data.url ? String(data.url) : null,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    body: content.trim(),
  };
});

if (errors.length) {
  console.error("✖ Invalid update files:\n  " + errors.join("\n  "));
  process.exit(1);
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(updates, null, 2) + "\n");
console.log(`✔ Compiled ${updates.length} update(s) → data/updates.json`);
