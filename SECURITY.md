# Security

## Secrets

- No secret is in the repository. `.env*` files are git-ignored (except `.env.example`, which has empty values only).
- Runtime secrets live in **Vercel environment variables**; workflow secrets in **GitHub Actions secrets**.
- All third-party calls (GitHub, LeetCode, Resend, Gemini) happen **server-side**. The CSP sets `connect-src 'self'`, so the browser can only call this site's own API.
- `/api/health` exposes only booleans ("is X configured"), never values.
- CI runs **gitleaks** on the full history and `npm audit` on production dependencies.

## Data exposure

- GitHub data comes from endpoints that return public data only, and is filtered again for `private === false` (unit-tested).
- The optional GitHub token should be fine-grained with **public read-only** access and no permissions.

## Input handling

| Endpoint | Controls |
|---|---|
| `POST /api/contact` | Same-origin check, 10 KB body cap, zod schema, honeypot field, minimum fill time, 3 requests / 10 min / IP, HTML-escaped e-mail body, `reply_to` instead of a spoofed `from` |
| `POST /api/assistant` | Same-origin check, zod (2–500 chars), 8 requests / 10 min / IP, grounded system prompt, token cap |
| `POST /api/revalidate` | Bearer secret compared with `timingSafeEqual` |
| Issue publishing | Runs only for issues by the repository owner; form parsed in JavaScript (no shell interpolation), validated (https URLs, ISO dates, enum sources, length limits) |

The in-memory rate limiter is per serverless instance (best effort). For a hard global limit, back `rateLimit()` with Upstash Redis.

## Headers

`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and no `X-Powered-By`.

## Reporting

Please report vulnerabilities privately using the e-mail address on the portfolio's contact section, not in a public issue.
