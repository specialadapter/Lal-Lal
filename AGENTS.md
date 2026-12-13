# AGENTS.md — LalLal.com AI Assistant Guide

## Project Summary
Community directory for Lalal, Victoria. Static site on GitHub Pages. Content in Markdown (content/). Custom Node build (src/build.js). Single CSS file. Service Worker for offline. No JavaScript framework.

## Key Conventions
- **Content first:** All data in content/*.md with YAML front-matter
- **Vanity URLs:** Businesses at /<slug>/, groups at /groups/<slug>.html, events at /events/<slug>.html, info at /<slug>/
- **Reserved slugs:** falls, railway, mining, reservoir, businesses, groups, events, search, api, admin
- **Validation:** Zod schemas in build.js — every field validated at build time
- **No runtime deps:** Zero JavaScript shipped to browser except Service Worker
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
- ❌ Add server-side code
- ❌ Add analytics/tracking
- ❌ Change GitHub Pages hosting

## Testing Checklist
- npm run build:validate (must pass)
- npm run build (must succeed)
- Check: vanity URLs work, offline loads, dark mode, 200% zoom