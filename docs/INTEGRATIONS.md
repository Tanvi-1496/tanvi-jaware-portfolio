# Integrations

## GitHub

- **Endpoints:** `GET /users/Tanvi-1496`, `GET /users/Tanvi-1496/repos?type=owner&sort=pushed&per_page=100`, `GET /users/Tanvi-1496/events/public?per_page=60`, and GraphQL `user.contributionsCollection.contributionCalendar` (token only).
- **Private repositories can't leak.** `/users/{username}/repos` returns public repositories only, even with a token, and the code filters again on `private === false && visibility === "public"` (unit-tested).
- **New repositories** appear automatically: every public, non-fork repo not featured in `content/projects.json` is listed under *More on GitHub*, newest push first, with a `New` badge for 30 days. Exclusions are configured in `content/site.json → github.excludeRepos`.
- **Why not webhooks?** GitHub has no user-level "repository created" webhook (only repo, org and App webhooks). Hourly ISR plus a 6-hourly scheduled sync, with an on-demand `/api/revalidate`, gives near-real-time updates with no extra infrastructure.
- **Rate limits:** unauthenticated 60 requests/hour per IP. ISR means at most about 3 requests per hour from Vercel. Set `GITHUB_TOKEN` (5,000/hour) for headroom and the contribution calendar.

### Creating the optional token

GitHub → Settings → Developer settings → Fine-grained tokens → *Generate new token* → **Repository access: Public repositories (read-only)**, no extra permissions → paste it into Vercel as `GITHUB_TOKEN` and into the repo's Actions secrets as `GH_PUBLIC_DATA_TOKEN`. Never commit it or paste it into a chat.

### This site's own pipeline

`GET /repos/Tanvi-1496/tanvi-jaware-portfolio/actions/runs` (public, no token needed) powers *How this site ships*. Only run metadata is used: workflow name, status, commit headline, timing. Dependabot jobs and pull-request runs are filtered out, so the panel shows what actually ships the site. Snapshot: `data/pipeline.json` (the sync workflow has `actions: read` for this).

## LeetCode

LeetCode publishes **no official, documented API**. The options considered:

| Option | Verdict |
|---|---|
| HTML scraping | Rejected: brittle, and the profile is client-rendered |
| Third-party wrapper APIs (community-hosted) | Rejected: another party's uptime and rate limits between us and the data |
| **leetcode.com/graphql**, the public endpoint LeetCode's own profile pages use | **Chosen:** serves public profile data without auth |

Safeguards: server-side only, at most hourly (ISR) plus every 6 hours (Actions); a descriptive User-Agent; the response is **validated with zod**, so a schema change raises an error instead of rendering garbage; on any failure the site serves `data/leetcode.json` and labels it `cached snapshot`. No cookies, no login, no private data.

Acceptance rate = accepted submissions ÷ total submissions, the same figure the LeetCode profile shows. "Longest streak" is LeetCode's `userCalendar.streak`.

> Historical note: earlier recorded values were 45 solved (25 / 18 / 2). The first live fetch on 8 Dec 2026 returned **249 solved (123 / 111 / 15)**.

## LinkedIn

**Goal:** new LinkedIn posts appear on the portfolio.

**What LinkedIn allows** (per LinkedIn's developer documentation on Microsoft Learn, <https://learn.microsoft.com/linkedin/>):

- *Sign In with LinkedIn using OpenID Connect* (the self-serve product) returns only basic profile fields (name, photo, e-mail). It can't read posts.
- Reading a member's posts needs the `r_member_social` permission, which is restricted to approved partners. The Community Management API is aimed at organisation pages and requires an application review.
- There's no RSS or Atom feed for personal profiles.
- Automated scraping is prohibited by the LinkedIn User Agreement.

**Implemented alternative, a GitHub-native publishing feed:**

1. On GitHub: **Issues → New issue → 📣 Publish an update**. Paste the post link (LinkedIn → … → *Copy link to post*), a title and a short summary. It works from the GitHub mobile app.
2. `publish-update.yml` runs **only if the issue author is the repository owner**, parses the form in JavaScript (never in the shell), validates it, writes `content/updates/<date>-<slug>.md`, commits, comments and closes the issue.
3. The push triggers a Vercel deployment, and the post appears in *Latest updates* and the activity stream.

Alternatively, run `npm run new:update -- --title "…" --url https://www.linkedin.com/posts/… --body "…"` locally and push.

If LinkedIn ever grants API access to this app, a scheduled importer can write the same Markdown files and nothing else needs to change.

## Resend (contact form)

`POST /api/contact` → `https://api.resend.com/emails` with `reply_to` set to the visitor. Free tier: 3,000 e-mails/month. Without a verified domain, the sender `onboarding@resend.dev` can only deliver to the address that owns the Resend account, so sign up to Resend with the portfolio's contact address, or verify a domain.

## Gemini (optional assistant)

`POST /api/assistant` → `generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent`. The system prompt contains **only** the portfolio content and forbids inventing facts. Limited to 8 questions per 10 minutes per IP, 500 characters per question, 400 output tokens. The button isn't rendered unless `GEMINI_API_KEY` is set.
