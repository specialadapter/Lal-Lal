# AGENTS.md — Lal Lal AI Assistant Guide

## Project Summary
Community directory for Lalal, Victoria. Static site on GitHub Pages. Content in Markdown (content/). Custom Node build (src/build.js). Single CSS file. Service Worker for offline. No JavaScript framework.

## Key Conventions
- **Content first:** All data in content/*.md with YAML front-matter
- **Vanity URLs:** Businesses at /<slug>/, groups at /groups/<slug>.html, events at /events/<slug>.html, info at /<slug>/
- **Reserved slugs:** falls, railway, mining, reservoir, businesses, groups, events, search, api, admin
- **Validation:** Zod schemas in build.js — every field validated at build time
- **No runtime deps:** Zero JavaScript shipped to browser except the Service Worker and the ~700-byte first-party analytics beacon (`worker/`). No frameworks, no vendor scripts.
- **Analytics:** first-party Cloudflare Worker + D1 in `worker/` (see `worker/README.md`) — no cookies, no IP storage, no vendor. `src/build.js` injects the beacon when `ANALYTICS_HOST` is set (unset = no tag). Deploy with `cd worker && npm run deploy`; dashboard at `stats.lallal.com/stats`, gated by the `ADMIN_TOKEN` secret.
- **Design tokens:** All colors/spacing/type in src/styles.css :root

## How to Make Changes
| Task | Files to Edit |
|------|---------------|
| Add listing | content/businesses|groups|events|info/*.md |
| Change design | src/styles.css (tokens), templates/ |
| Add field | build.js (schema), content/*.md, templates/partials/*.html |
| Fix bug | src/build.js, src/styles.css, templates/ |

## What NOT to Do
- ❌ Add npm dependencies without discussion
- ❌ Add frameworks (React, Vue, Astro, etc.)
- ❌ Add server-side code to the site (the `worker/` analytics service is the only exception — it deploys separately to Cloudflare, never to GitHub Pages)
- ❌ Add third-party analytics or tracking scripts (Google Analytics, Meta pixel, hosted Plausible). The self-hosted Cloudflare counter in `worker/` is the only permitted analytics.
- ❌ Store IP addresses, user agents, cookies, or persistent visitor IDs in analytics.
- ❌ Change GitHub Pages hosting

## Testing Checklist
- npm run build:validate (must pass)
- npm run build (must succeed)
- Check: vanity URLs work, offline loads, dark mode, 200% zoom