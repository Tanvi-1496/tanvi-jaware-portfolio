# Architecture

## Goals

1. **Self-updating.** New repos, LeetCode progress and posts appear without code changes.
2. **Never broken by a third party.** If GitHub or LeetCode is down or changes, the site still renders.
3. **Secure by default.** No secret reaches the browser; no private data is fetched.
4. **Cheap and simple.** Free tiers only, one deployable, no database to run.

## Shape of the system

```
┌──────────────────────── Vercel ───────────────────────────┐
│  Next.js 16 (App Router)                                  │
│   ├─ /             server component, ISR revalidate = 1h  │
│   ├─ /resume       server component, ISR revalidate = 1h  │
│   ├─ /api/github   GET  (ISR-cached JSON)                 │
│   ├─ /api/leetcode GET  (ISR-cached JSON)                 │
│   ├─ /api/activity GET  (ISR-cached JSON)                 │
│   ├─ /api/pipeline GET  (this repo's Actions runs)        │
│   ├─ /api/contact  POST → Resend                          │
│   ├─ /api/assistant POST → Gemini (optional)              │
│   ├─ /api/revalidate POST (bearer secret)                 │
│   └─ /api/health   GET  (booleans only)                   │
└───────────────────────────────────────────────────────────┘
        ▲ git push → production deploy
┌──────────────── GitHub repository ────────────────────────┐
│ content/   ← hand-edited JSON / Markdown (validated)      │
│ data/      ← snapshots written by sync-data workflow      │
│ src/lib/integrations/  ← framework-free API clients       │
│ .github/workflows/  ci · smoke-test · sync-data ·         │
│                     publish-update · link-check           │
└───────────────────────────────────────────────────────────┘
```

### Layers

| Layer | Path | Responsibility |
|---|---|---|
| Content | `content/`, `src/lib/content/` | Typed, zod-validated profile data. A bad edit fails CI, not production. |
| Integrations | `src/lib/integrations/` | Pure fetch + normalise + validate for GitHub and LeetCode. No Next.js imports, so the same code runs in the app **and** in the Node sync script. |
| Data access | `src/lib/data.ts` | Live first, committed snapshot on failure. Returns `{ data, source }`. |
| Domain | `src/lib/activity.ts` | Merges sources into one de-duplicated, sorted feed. |
| API | `src/app/api/*` | Thin route handlers: validation, rate limiting, cache headers. |
| UI | `src/components/` | Server components by default; client components only for interactivity (nav, theme, filters, forms, assistant, particles). |

## Why no separate FastAPI/Render backend?

Next.js route handlers replace the FastAPI service on Render because:

- **Cold starts.** Render's free tier sleeps after inactivity, so a recruiter's first visit would wait for the backend to wake.
- **One deploy, one set of secrets, one origin.** Same-origin API calls need no CORS configuration at all, which removes a class of misconfiguration.
- **The work is I/O-bound glue.** It's fetch, validate, cache. There's no heavy Python computation that would justify a second runtime.

The previous live site (a Create React App build in `Tanvi-1496/portfolio`) made no backend calls, so no backend functionality was lost. The Gemini and Resend features are implemented here as `/api/assistant` and `/api/contact`.

## Freshness model

| Data | Live refresh | Fallback |
|---|---|---|
| GitHub repos and events | ISR, hourly (or instantly via `/api/revalidate`) | `data/github.json`, refreshed every 6 h by Actions |
| GitHub contribution calendar | needs `GITHUB_TOKEN` on Vercel | Snapshot (the Action has a token) |
| LeetCode | ISR, hourly | `data/leetcode.json`, every 6 h |
| Pipeline runs (this repo) | ISR, hourly | `data/pipeline.json`, every 6 h |
| Updates / content | on deploy (git push) | n/a |

`data/github.json` was initially seeded with only repository names and last-commit dates (`"seed": true`). The first sync run or Vercel build replaces it with full API data.

## De-duplication rules (activity stream)

- Each item has a stable id (`gh-repo-<name>`, `gh-push-<repo>:<day>`, `lc-<slug>`, `update-<slug>`).
- A repository creation seen in both the event stream and the repo list collapses to one item (earliest date, keeps the description).
- Multiple pushes to the same repo on the same day collapse into "Pushed N commits".
- LeetCode re-submissions of the same problem keep only the latest; LeetCode is capped at 4 items so it can't crowd out other sources.

## Design system

- Palette: ink navy `#070b1a`, violet `#8b7cf6`, lavender `#c9b8ff`, blue `#6f8dff`, gold accent `#d9b76e`; a matching light theme.
- Type: Fraunces (display serif, echoing the signature on the portrait), Inter (body), JetBrains Mono (labels and data).
- Data colours: the Easy/Medium/Hard palette was validated for colour-vision deficiency and contrast in both themes; heatmaps use a single-hue sequential violet ramp, with a table view for screen readers.
- Motion: one subtle particle canvas (30 fps cap, pauses off-screen), gentle reveal-on-scroll, all disabled under `prefers-reduced-motion`.

## Delivery pipeline

```
git push ─▶ CI (typecheck · tests · build · audit · gitleaks)
        └▶ Vercel build ─▶ production ─▶ deployment_status ─▶ smoke test (12 checks on the live URL)
every 6 h ─▶ sync-data ─▶ commits snapshots ─▶ Vercel redeploy ─▶ smoke test
weekly    ─▶ link-check ─▶ opens an issue only when something is broken
```

The smoke test also compares the `commit` reported by `/api/health` with the commit that triggered the deployment, so it proves the new version is the one being served.
