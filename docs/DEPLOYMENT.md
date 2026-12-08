# Deployment

Production runs on **Vercel**, connected to `github.com/Tanvi-1496/tanvi-jaware-portfolio`. Do the steps in order. Only steps 1–4 are required; the site works fully without any API key.

## 1. Import the project into Vercel (required, once)

1. Go to <https://vercel.com/signup> → **Continue with GitHub** (use the Hobby / free plan).
2. Dashboard → **Add New… → Project**.
3. Under *Import Git Repository*, find `tanvi-jaware-portfolio` → **Import**.
   If it isn't listed: **Adjust GitHub App Permissions** → allow access to this repository → back to Vercel.
4. On the *Configure Project* screen, leave everything as detected:
   - Framework preset: **Next.js**
   - Root directory: `./`
   - Build command: `npm run build` · Install command: `npm install` (defaults)
5. Click **Deploy** and wait about 1–2 minutes until you see *Congratulations*.
6. Click **Continue to Dashboard** and note the production domain under **Domains**, e.g. `tanvi-jaware-portfolio.vercel.app`. This is **your site URL** below.

From now on **every push to `main` deploys to production** and every pull request gets a preview URL.

## 2. Set the site URL on Vercel (required for correct SEO links)

Vercel → your project → **Settings → Environment Variables** → add:

| Key | Value | Environments |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<your site URL>` (no trailing slash) | Production, Preview, Development |

Then **Deployments → ⋯ (latest) → Redeploy**. This fixes the canonical URL, sitemap, Open Graph image links and JSON-LD.

## 3. GitHub repository settings (required for automation)

Open `https://github.com/Tanvi-1496/tanvi-jaware-portfolio/settings`.

1. **Actions → General → Workflow permissions** → select **Read and write permissions** → **Save**.
   (Lets the sync and publish workflows commit snapshots and updates.)
2. **Secrets and variables → Actions → Variables tab → New repository variable**:
   - Name `SITE_URL`, value `https://<your site URL>` (same as step 2).
   The post-deploy smoke test and the sync workflow use it.
3. **Issues → Labels → New label**: create `update` (used by the publish-update issue form).
   Optionally also create `link-check` (the link checker creates it on first use otherwise).

## 4. Run the workflows once (required, 2 minutes)

Repository → **Actions** tab:

1. **Sync live data → Run workflow → Run workflow**. Wait for the green tick. It commits fresh `data/github.json`, `data/leetcode.json` and `data/pipeline.json`; Vercel redeploys automatically.
2. When that deployment finishes, **Post-deploy smoke test** starts on its own (it runs after every successful production deployment). Open it: the summary shows a table of 12 checks.
   To run it by hand: *Post-deploy smoke test → Run workflow* and paste your site URL.
3. **Link check → Run workflow** (optional) to confirm all links work.

## 5. Optional features (each one is independent)

Add these in **Vercel → Settings → Environment Variables**, then **Redeploy**. Never commit keys or paste them into chats or issues.

| Feature | Variables | How to get the value |
|---|---|---|
| Contact form sends e-mail (otherwise it falls back to opening the visitor's mail app) | `RESEND_API_KEY` | <https://resend.com> → sign up **with the same e-mail address shown on the portfolio** → API Keys → Create (permission: *Sending access*). Without a verified domain Resend can only deliver to the account owner's address, which is exactly what the form needs. |
| | `CONTACT_FROM_EMAIL` (optional) | Only after verifying your own domain in Resend, e.g. `Portfolio <hello@yourdomain.com>` |
| "Ask about me" AI assistant | `GEMINI_API_KEY` | <https://aistudio.google.com/apikey> → Create API key |
| Higher GitHub rate limit + live contribution calendar | `GITHUB_TOKEN` | GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate → *Repository access: Public repositories (read-only)*, no permissions → copy |
| Instant refresh after each data sync | `REVALIDATE_SECRET` | Any long random string, e.g. run `openssl rand -hex 32`, or a password manager's generator (32+ characters) |

And in **GitHub → Settings → Secrets and variables → Actions → Secrets**:

| Secret | Value |
|---|---|
| `GH_PUBLIC_DATA_TOKEN` | The same kind of fine-grained, public-read-only token (fills the contribution calendar in snapshots) |
| `REVALIDATE_SECRET` | Exactly the same value as on Vercel |

Check what's switched on: `https://<your site URL>/api/health` shows each integration as `true`/`false` (never the values).

## 6. Day-to-day

| You want to… | Do this |
|---|---|
| Show a new project | Make the GitHub repo public. It appears automatically within an hour. |
| Share a LinkedIn post | GitHub repo → **Issues → New issue → 📣 Publish an update** → paste the post link + a short summary → Submit. Live in ~2 minutes. |
| Edit text, grades, internships, certificates | Edit the file in `content/` on GitHub (pencil icon) → Commit. CI validates it; Vercel deploys it. |
| Add a résumé PDF | Upload to `public/resume/`, set `content/site.json → resume.pdf`. |
| See if everything is healthy | README badges, or the *How this site ships* panel on the site itself. |

## Custom domain (optional)

Vercel → Project → **Settings → Domains** → add the domain → follow the DNS instructions at your registrar. Then update `NEXT_PUBLIC_SITE_URL` on Vercel and `SITE_URL` on GitHub, and redeploy.

## Verify by hand

```bash
curl -s https://<your-domain>/api/health
npm run smoke -- https://<your-domain>
```

## Rollback

Vercel → **Deployments** → choose a previous deployment → ⋯ → **Promote to Production**. Fix forward with a new commit afterwards.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Sync or publish workflow fails with `403` on `git push` | Step 3.1: workflow permissions must be *Read and write*. |
| Smoke test fails with `HTTP 401` | It is testing a protected preview URL. Set the `SITE_URL` variable (step 3.2) to the production domain. |
| Smoke test says `live commit X, expected Y` | Production is aliased to an older deployment (e.g. after a rollback). Promote the latest deployment, or ignore if intentional. |
| GitHub panel shows *cached snapshot* | The GitHub API rate-limited the server. Add `GITHUB_TOKEN` (step 5). The snapshot is still correct as of the last sync. |
| Contact form opens the mail app instead of sending | `RESEND_API_KEY` isn't set, or Resend rejected the sender. See step 5. |
| Publish-update issue isn't processed | The issue must be opened by the repository owner, and the `update` label must exist (step 3.3). |
