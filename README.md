<div align="center">

# Tanvi Jaware: Portfolio Platform

**A self-updating personal portfolio, engineered like a product.**
DevOps & Cloud Engineer · Full-Stack & Android Developer

[Live site](https://tanvi-jaware-portfolio.vercel.app) · [GitHub](https://github.com/Tanvi-1496) · [LinkedIn](https://www.linkedin.com/in/tanvijaware/) · [LeetCode](https://leetcode.com/u/Tanvi_1496/)

[![CI](https://github.com/Tanvi-1496/tanvi-jaware-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Tanvi-1496/tanvi-jaware-portfolio/actions/workflows/ci.yml)
[![Sync live data](https://github.com/Tanvi-1496/tanvi-jaware-portfolio/actions/workflows/sync-data.yml/badge.svg)](https://github.com/Tanvi-1496/tanvi-jaware-portfolio/actions/workflows/sync-data.yml)
[![Post-deploy smoke test](https://github.com/Tanvi-1496/tanvi-jaware-portfolio/actions/workflows/smoke-test.yml/badge.svg)](https://github.com/Tanvi-1496/tanvi-jaware-portfolio/actions/workflows/smoke-test.yml)

<img src="docs/screenshots/hero-dark.jpg" alt="Portfolio hero section in dark mode" width="100%">

</div>

## Overview

Most student portfolios are static pages that go stale the week after they're published. This one keeps itself current:

- **Create a public GitHub repo** and it appears in *More on GitHub* (with a `New` badge) and in the activity stream, with no code change.
- **Solve LeetCode problems** and the dashboard's totals, difficulty split, submission heatmap and recent solves update on their own.
- **Publish a LinkedIn post or achievement** by filling in a GitHub issue form. An Action commits it, and Vercel deploys it.
- **Every deploy tests itself.** After Vercel ships a commit, a smoke test hits the live site and fails loudly if a page, API or security header breaks. The site shows its own pipeline runs in *How this site ships*.
- **Edit content** (education, experience, projects, skills, certificates) as JSON, validated at build time. You never touch React.

## Features

| Area | What it does |
|---|---|
| Hero | Real portrait, live "status" panel with GitHub and LeetCode numbers, clear calls to action |
| About · Experience · Education | Timeline with ongoing/completed state; academic record with CGPA and honours |
| Projects | Curated cards with facts, tech badges, architecture flow diagrams, live stars and last-push dates, category filters |
| More on GitHub | Every public, non-fork repository, auto-synced, with `New` badges for repos under 30 days old |
| Skills | Categories with **applied vs explored** distinction and "used in" evidence. No fake percentages |
| Certifications | Certificates, letters and achievements, with file and verification-URL slots for future uploads |
| Live dashboard | GitHub panel (repos, stars, languages, contribution calendar), LeetCode panel (solved, difficulty, acceptance, streak, heatmap, recent), unified de-duplicated activity stream |
| How this site ships | The portfolio's own CI/CD as a live panel: pipeline stages and the latest real GitHub Actions runs (status, commit, duration) |
| Command palette | `Ctrl` + `K` (or `/`) to jump to any section or project, open profiles, copy the e-mail address or switch theme. Projects are added automatically from content |
| Latest updates | LinkedIn posts and milestones from `content/updates/*.md` |
| Résumé | `/resume` is generated from the same data and print/PDF-optimised; it can be swapped for a static PDF |
| Contact | Validated form → Resend e-mail, with honeypot, timing check, rate limit and a mailto fallback |
| Ask about me (optional) | Gemini answers questions using **only** portfolio content; hidden unless a key is set |
| Quality | Dark/light themes, responsive, reduced-motion aware, skip link, semantic landmarks, JSON-LD, OG image, sitemap, robots |

## Technology stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router) + **TypeScript** | Server components keep tokens server-side; ISR gives static speed with hourly freshness |
| Styling | **Tailwind CSS 4** with CSS-variable design tokens | One token set drives dark and light themes |
| Fonts | Fraunces · Inter · JetBrains Mono (self-hosted via Fontsource) | No third-party font requests |
| Validation | **zod** | Content, upstream API responses and form input |
| Hosting | **Vercel** | Git-push deploys, preview URLs, edge cache, free tier |
| Automation | **GitHub Actions** | CI, 6-hourly data sync, issue-to-content publishing, Dependabot |
| E-mail | **Resend** (REST) | Contact form |
| AI (optional) | **Gemini** (REST) | Grounded Q&A |

No database and no separate backend server: the "backend" is a set of route handlers deployed as serverless functions alongside the site. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the reasoning.

## Architecture

```mermaid
flowchart LR
  subgraph Sources
    GH[GitHub REST/GraphQL]
    LC[LeetCode GraphQL]
    MD[content/*.json + updates/*.md]
  end
  subgraph Vercel
    ISR[Next.js server components<br/>ISR · revalidate 1h]
    API[/api/* route handlers/]
  end
  subgraph GitHub Actions
    SYNC[sync-data · every 6h]
    PUB[publish-update · issue form]
    CI[CI · typecheck/test/build/gitleaks]
    SMOKE[smoke-test · after each deploy]
    LINKS[link-check · weekly]
  end
  GH --> ISR
  LC --> ISR
  MD --> ISR
  SYNC -->|commit data/*.json snapshots| REPO[(Git repo)]
  PUB -->|commit content/updates/*.md| REPO
  REPO -->|push → deploy| Vercel
  Vercel -->|deployment_status| SMOKE
  ISR -. on upstream failure .-> SNAP[data/*.json snapshot]
  API --> Resend
  API --> Gemini
```

Data flow per request: **live API (cached by ISR) → on failure, the committed snapshot**. Every panel shows whether it's `live` or a `cached snapshot`.

## Integrations

| Integration | How | Auth |
|---|---|---|
| GitHub repos and events | `GET /users/{u}/repos`, `GET /users/{u}/events/public`, which only ever return public data | Optional `GITHUB_TOKEN` (fine-grained, no permissions) raises rate limits |
| GitHub contributions | GraphQL `contributionsCollection` | Needs a token; the sync workflow fills the snapshot |
| LeetCode | Public GraphQL endpoint used by leetcode.com profile pages, validated with zod, cached hourly, snapshot fallback | None |
| LinkedIn | **Issue-form publishing workflow.** LinkedIn's APIs don't allow reading your own posts without partner approval, and scraping breaks its terms | GitHub (repo owner only) |
| Contact | Resend REST API | `RESEND_API_KEY` |
| Assistant | Gemini `generateContent` | `GEMINI_API_KEY` |

Details and trade-offs: [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).

## Automation

| Workflow | Trigger | Result |
|---|---|---|
| `ci.yml` | push, PR | typecheck, 15 unit tests, production build, `npm audit`, gitleaks secret scan |
| `smoke-test.yml` | every successful Vercel production deployment, manual | 12 checks on the live URL: pages, all APIs, security headers, robots/sitemap, OG image, 404, contact validation, and that the deployed commit is the expected one |
| `sync-data.yml` | every 6 h, manual | refreshes `data/github.json`, `data/leetcode.json` and `data/pipeline.json`, commits only on change, pings `/api/revalidate` |
| `publish-update.yml` | issue opened/edited by the owner | validates the form, writes `content/updates/<date>-<slug>.md`, commits, comments, closes the issue |
| `link-check.yml` | weekly, manual | checks every link in content and docs; opens (or updates) one `link-check` issue if any are broken |
| Dependabot | weekly / monthly | grouped minor and patch updates for npm, grouped Actions updates; major versions are upgraded by hand |

## Local setup

```bash
git clone https://github.com/Tanvi-1496/tanvi-jaware-portfolio.git
cd tanvi-jaware-portfolio
npm ci
cp .env.example .env.local   # every variable is optional
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` · `npm test` | TypeScript and Vitest |
| `npm run dev:wasm` | Dev server for machines that block Next's native compiler (see below) |
| `npm run sync:data` | Refresh the GitHub, LeetCode and pipeline snapshots locally |
| `npm run smoke -- https://<site>` | Run the post-deploy smoke test against any URL |
| `npm run new:update -- --title "…" --source linkedin --url https://… --body "…"` | Create an update from the CLI |

Requires Node.js ≥ 20.9 (22 recommended; the sync script uses Node's built-in TypeScript type stripping).

**Windows with Smart App Control / Application Control.** If `npm run dev` fails with *"An Application Control policy has blocked this file … Failed to load SWC binary"*, Windows is blocking Next's native compiler. Leave the security setting on and use the WebAssembly compiler instead:

```bash
npm.cmd i --no-save @next/swc-wasm-nodejs@16.5.1
npm.cmd run dev:wasm
```

It's slower on the first page load but otherwise identical. Vercel builds on Linux and is not affected.

## Deployment

Vercel, connected to this repository: every push to `main` deploys to production, and every PR gets a preview URL. Step-by-step instructions, environment variables and the GitHub secrets for the workflows are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Updating content

See [docs/CONTENT.md](docs/CONTENT.md). In short:

- **New repo** → nothing to do.
- **LinkedIn post / achievement** → *Issues → New issue → 📣 Publish an update*.
- **New project card, internship, certificate** → edit the matching file in `content/`.
- **Certificate file** → drop it in `public/certificates/` and set `"file"` in `content/certifications.json`.

## Screenshots

| | |
|---|---|
| <img src="docs/screenshots/projects.jpg" alt="Projects section"> | <img src="docs/screenshots/live.jpg" alt="Live GitHub and LeetCode dashboard"> |
| <img src="docs/screenshots/hero-light.jpg" alt="Light theme"> | <img src="docs/screenshots/skills.jpg" alt="Skills section"> |
| <img src="docs/screenshots/experience.jpg" alt="Experience timeline"> | <img src="docs/screenshots/mobile.jpg" alt="Mobile layout" width="260"> |
| <img src="docs/screenshots/pipeline.jpg" alt="How this site ships: the portfolio's own CI/CD runs"> | <img src="docs/screenshots/command-palette.jpg" alt="Ctrl+K command palette"> |

## Security

Secrets live only in Vercel environment variables and GitHub Actions secrets; the browser talks only to this site's own API. Strict CSP and security headers, zod validation everywhere, rate limiting, honeypot, owner-only publishing, gitleaks in CI. See [SECURITY.md](SECURITY.md).

## Future improvements

- Upstash Redis behind the existing `rateLimit()` interface for a global rate limit
- Certificate image gallery with lightbox once files are uploaded
- Blog / write-ups section from MDX
- Lighthouse CI budget in the CI workflow
- Vercel preview deployments: a protection-bypass secret so the smoke test can also run on PR previews
- If LinkedIn approves API access: replace the issue form with an OAuth-based importer

## Licence

Code: [MIT](LICENSE). The portrait, personal content and résumé data are © Tanvi Jaware, all rights reserved. Please don't reuse them.
