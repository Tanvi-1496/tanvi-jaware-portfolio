# Deployment

Production runs on **Vercel**, connected to `github.com/Tanvi-1496/tanvi-jaware-portfolio`.

## 1. Import the project (once)

1. Sign in at <https://vercel.com> with GitHub.
2. **Add New… → Project → Import** `tanvi-jaware-portfolio`. Vercel auto-detects Next.js; keep the defaults (build `npm run build`, Node 22).
3. Click **Deploy**.

From then on: **every push to `main` deploys to production**, and every pull request gets a preview URL.

## 2. Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Required | Value |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | recommended | Production URL, e.g. `https://tanvi-jaware-portfolio.vercel.app` (canonical, sitemap, OG) |
| `GITHUB_TOKEN` | optional | Fine-grained token, public repos read-only, no permissions |
| `RESEND_API_KEY` | for the contact form | From resend.com → API Keys |
| `CONTACT_TO_EMAIL` | optional | Defaults to the e-mail in `content/site.json` |
| `CONTACT_FROM_EMAIL` | optional | `Name <sender@verified-domain>`; defaults to `onboarding@resend.dev` |
| `GEMINI_API_KEY` | optional | Google AI Studio key; enables "Ask about me" |
| `GEMINI_MODEL` | optional | Default `gemini-2.5-flash` |
| `REVALIDATE_SECRET` | optional | `openssl rand -hex 32`; enables `/api/revalidate` |

Redeploy after changing variables (Deployments → ⋯ → Redeploy).

## 3. GitHub repository settings

**Settings → Secrets and variables → Actions**

| Kind | Name | Purpose |
|---|---|---|
| Secret | `GH_PUBLIC_DATA_TOKEN` | optional: contribution calendar in snapshots |
| Secret | `REVALIDATE_SECRET` | optional: same value as on Vercel |
| Variable | `SITE_URL` | optional: production URL, for on-demand refresh after sync |

**Settings → Actions → General → Workflow permissions:** *Read and write permissions* (lets the sync and publish workflows commit).

**Issues → Labels:** create a label named `update` (the issue form applies it automatically).

## 4. Verify

```bash
curl -s https://<your-domain>/api/health
curl -s https://<your-domain>/api/leetcode | head -c 300
curl -s https://<your-domain>/api/github | head -c 300
```

`/api/health` reports which optional integrations are configured, as booleans only.

## Custom domain (optional)

Vercel → Project → Settings → Domains → add the domain and follow the DNS instructions. Then update `NEXT_PUBLIC_SITE_URL`.

## Rollback

Vercel → Deployments → choose a previous deployment → **Promote to Production**.
