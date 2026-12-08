# Updating content

Everything a visitor reads comes from `content/`. CI validates every change (`src/lib/content/schema.ts`), so a typo fails the build instead of the live site.

| I want to… | Do this |
|---|---|
| Show a new GitHub repo | Nothing. It appears automatically. To feature it with a rich card, add an entry to `content/projects.json` with `"repo": "<name>"`; it is then also searchable in the Ctrl+K command palette. |
| Hide a repo | Add its name to `content/site.json → github.excludeRepos`. |
| Post a LinkedIn update or achievement | GitHub → **Issues → New issue → 📣 Publish an update**. Or `npm run new:update -- --title "…" --source linkedin --url … --body "…"`. |
| Add an internship or training | Add an object to `content/experience.json` (`status`: `ongoing` or `completed`). |
| Add a certificate | Add it to `content/certifications.json`. To attach the file, put it in `public/certificates/` and set `"file": "/certificates/<name>.pdf"`. Set `"url"` only to an official verification link from the issuer. |
| Update grades | `content/education.json` |
| Change skills | `content/skills.json`. `"level": "applied"` (used hands-on) or `"explored"`; `usedIn` lists project or experience ids shown on hover. |
| Use a PDF résumé instead of the generated one | Put it in `public/resume/` and set `content/site.json → resume.pdf` to `"/resume/<file>.pdf"`. |
| Change headline, intro, about | `content/site.json` |

Update files (`content/updates/*.md`):

```markdown
---
title: "Completed the CKA course"
date: "2026-12-20"
source: certification   # linkedin | achievement | project | certification | portfolio | talk | other
url: "https://www.linkedin.com/posts/..."   # or null
tags: ["Kubernetes"]
---
A short plain-text summary shown on the card.
```
