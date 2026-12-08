/**
 * Post-deploy smoke test. Checks that a deployed portfolio actually works:
 * pages render, every API answers with valid JSON, security headers are present,
 * SEO files exist, unknown routes 404, and (optionally) the expected commit is live.
 *
 *   node scripts/smoke-test.mjs https://your-site.vercel.app
 *   EXPECTED_SHA=<sha> node scripts/smoke-test.mjs <url>
 *
 * No dependencies. Exits non-zero on any failure. Run by .github/workflows/smoke-test.yml
 * after every successful Vercel production deployment.
 */
const base = (process.argv[2] || process.env.SITE_URL || "").replace(/\/+$/, "");
if (!/^https?:\/\/[^\s]+$/.test(base)) {
  console.error("Usage: node scripts/smoke-test.mjs <https://site-url>");
  process.exit(2);
}
const expectedSha = (process.env.EXPECTED_SHA || "").slice(0, 7);

const results = [];
async function check(name, fn) {
  const t = Date.now();
  try {
    const note = await fn();
    results.push({ ok: true, name, note: note ?? "", ms: Date.now() - t });
  } catch (err) {
    results.push({ ok: false, name, note: err.message, ms: Date.now() - t });
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
async function get(path, { retries = 2 } = {}) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(20000), headers: { "User-Agent": "portfolio-smoke-test" } });
      return res;
    } catch (err) {
      if (i >= retries) throw new Error(`request failed: ${err.message}`);
      await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
    }
  }
}
async function getJson(path) {
  const res = await get(path);
  assert(res.status === 200, `HTTP ${res.status}`);
  assert((res.headers.get("content-type") || "").includes("application/json"), "not JSON");
  return res.json();
}

await check("home page renders", async () => {
  const res = await get("/");
  assert(res.status === 200, `HTTP ${res.status}`);
  const html = await res.text();
  for (const id of ["about", "experience", "projects", "skills", "live", "updates", "contact"]) assert(html.includes(`id="${id}"`), `section #${id} missing`);
  assert(html.includes("application/ld+json"), "JSON-LD missing");
  return `${Math.round(html.length / 1024)} KB`;
});

await check("security headers", async () => {
  const h = (await get("/")).headers;
  const need = ["content-security-policy", "strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy"];
  const missing = need.filter((n) => !h.get(n));
  assert(!missing.length, `missing: ${missing.join(", ")}`);
  assert(!h.get("x-powered-by"), "x-powered-by is exposed");
  return `${need.length} present`;
});

await check("résumé page", async () => {
  const res = await get("/resume");
  assert(res.status === 200, `HTTP ${res.status}`);
});

await check("/api/health", async () => {
  const j = await getJson("/api/health");
  assert(j.status === "ok", "status not ok");
  const exposed = Object.values(j.integrations ?? {}).some((v) => typeof v !== "boolean");
  assert(!exposed, "integrations must be booleans only");
  if (expectedSha && j.commit) assert(j.commit === expectedSha, `live commit ${j.commit}, expected ${expectedSha}`);
  return `commit ${j.commit ?? "n/a"}; ${Object.entries(j.integrations).map(([k, v]) => `${k}=${v ? "on" : "off"}`).join(" ")}`;
});

for (const [path, test] of [
  ["/api/github", (j) => Array.isArray(j.repos) && `${j.repos.length} repos`],
  ["/api/leetcode", (j) => typeof j.solved?.all === "number" && `${j.solved.all} solved`],
  ["/api/activity", (j) => Array.isArray(j.items ?? j) && `${(j.items ?? j).length} items`],
  ["/api/pipeline", (j) => Array.isArray(j.recent) && `${j.recent.length} runs`],
]) {
  await check(path, async () => {
    const j = await getJson(path);
    const note = test(j);
    assert(note, "unexpected shape");
    return `${note}, source=${j.source ?? "n/a"}`;
  });
}

await check("robots.txt + sitemap.xml", async () => {
  assert((await get("/robots.txt")).status === 200, "robots.txt");
  assert((await get("/sitemap.xml")).status === 200, "sitemap.xml");
});

await check("Open Graph image", async () => {
  const res = await get("/opengraph-image");
  assert(res.status === 200, `HTTP ${res.status}`);
  assert((res.headers.get("content-type") || "").startsWith("image/"), "not an image");
});

await check("unknown route returns 404", async () => {
  const res = await get("/this-page-does-not-exist-" + Date.now());
  assert(res.status === 404, `HTTP ${res.status}`);
});

await check("contact API rejects bad input", async () => {
  const res = await fetch(base + "/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: "{}",
    signal: AbortSignal.timeout(20000),
  });
  assert(res.status >= 400 && res.status < 500, `HTTP ${res.status}, expected 4xx`);
});

const failed = results.filter((r) => !r.ok);
const lines = results.map((r) => `${r.ok ? "✔" : "✖"} ${r.name.padEnd(32)} ${String(r.ms).padStart(5)} ms  ${r.note}`);
console.log(`Smoke test: ${base}\n\n${lines.join("\n")}\n\n${results.length - failed.length}/${results.length} passed`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const fs = await import("node:fs");
  const rows = results.map((r) => `| ${r.ok ? "✅" : "❌"} | ${r.name} | ${r.ms} ms | ${r.note.replace(/\|/g, "\\|")} |`).join("\n");
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Smoke test: ${base}\n\n| | Check | Time | Detail |\n|---|---|---|---|\n${rows}\n\n**${results.length - failed.length}/${results.length} passed**\n`);
}
process.exit(failed.length ? 1 : 0);
