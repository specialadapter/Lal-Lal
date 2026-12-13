# Contributing to LalLal.com

> For community members: **you don't need this file.** Just [open an issue](https://github.com/<your-username>/<repo-name>/issues/new/choose) using our templates — no Git or Markdown knowledge required.

This guide is for developers who want to contribute code, fix bugs, or improve the site itself.

---

## Quick start

```bash
# Prereqs: Node.js 18+, npm
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
npm ci

# Build once
npm run build

# Dev server with live reload (http://localhost:3000)
npm run dev
```

---

## Project structure

```
├── content/                 # Source content (Markdown + YAML front-matter)
│   ├── businesses/
│   ├── groups/
│   ├── events/
│   └── info/
├── src/
│   ├── build.js             # Static site generator
│   ├── styles.css           # Single stylesheet
│   ├── sw.js                # Service worker source
│   └── templates/           # HTML templates (partials + pages)
├── scripts/
│   ├── dev.js               # Dev server
│   └── new-listing.js       # CLI helper
├── public/                  # Generated site (committed for Pages)
├── .github/workflows/       # CI/CD
└── package.json
```

---

## Front-matter schemas

All listings validated at build time via Zod. Invalid data = build fails.

### Business (`content/businesses/*.md`)

```yaml
---
name: "Café Mary"                    # required, unique
category: "cafe"                     # required, enum (see below)
description: "Morning coffee..."     # required, min 10 chars
type: "business"                     # required, literal
address: "12 Main St, Lalal VIC 3352"
phone: "+61 3 5555 0123"
email: "mary@cafemary.com.au"
website: "https://cafemary.com.au"
hours:
  monday: "7:00–15:00"
  friday: "7:00–19:00"
coordinates: [-37.5678, 143.8421]
tags: ["coffee", "wheelchair-accessible"]
last_verified: "2026-01-15"
---
```

**Business categories:** `cafe`, `restaurant`, `pub`, `accommodation`, `retail`, `farm-gate`, `health`, `professional`, `trades`, `automotive`, `other`

### Group (`content/groups/*.md`)

```yaml
---
name: "Lalal Landcare"
category: "environment"
description: "Monthly working bees..."
type: "group"
address: "Lalal Reserve"
phone: "+61 3 5555 0456"
email: "landcare@lalal.org"
website: "https://facebook.com/lalallandcare"
meeting_time: "First Saturday 9am"
meeting_location: "Lalal Reserve entrance"
contact_person: "Sarah Johnson"
tags: ["volunteer", "outdoors", "free"]
last_verified: "2026-01-10"
---
```

**Group categories:** `community`, `sport`, `arts`, `environment`, `health-support`, `education`, `seniors`, `youth`, `emergency`, `other`

### Event (`content/events/*.md`)

```yaml
---
name: "Lalal Autumn Market"
category: "market"
description: "Local produce, crafts, food..."
type: "event"
date: "2026-03-15"
end_date: "2026-03-15"
start_time: "09:00"
end_time: "14:00"
location: "Lalal Hall, 5 Main St"
cost: "Free entry"
booking_required: false
booking_url: ""
recurring: "monthly"
tags: ["market", "family-friendly", "local-produce"]
last_verified: "2026-01-12"
---
```

**Event categories:** `market`, `workshop`, `fundraiser`, `festival`, `meetup`, `class`, `performance`, `other`
**Recurring values:** `weekly`, `fortnightly`, `monthly`, `annually`

### Info (`content/info/*.md`)

```yaml
---
name: "Lal Lal Falls"
category: "natural-feature"
description: "A seasonal waterfall..."
type: "info"
location: "Lal Lal Falls Reserve, Lal Lal VIC 3352"
tags: ["waterfall", "walking-track", "volcanic-geology"]
last_verified: "2026-01-15"
---
```

**Info categories:** `natural-feature`, `heritage`, `infrastructure`, `cultural`

---

## Development workflow

1. **Create a branch** — `git checkout -b fix/search-bug`
2. **Make changes** — edit files in `src/`, `scripts/`, or templates
3. **Test locally** — `npm run dev` → verify at `http://localhost:3000`
4. **Validate content** — `npm run build:validate` (checks all Markdown)
5. **Commit** — conventional commits preferred: `fix: handle accented search terms`
6. **Push & PR** — link related issue: `Fixes #42`

---

## Coding standards

- **Vanilla JS only** — no frameworks, no build step for client code
- **ES modules** — `type: "module"` in package.json
- **CSS custom properties** — for all colors, spacing, type scale
- **Mobile-first** — test at 320px, 768px, 1024px+
- **Accessibility first** — semantic HTML, focus states, ARIA only where needed
- **No runtime dependencies** — all deps in `devDependencies`

---

## Adding a new template

1. Create `src/templates/partials/new-thing.html`
2. Import/render in `src/build.js`
3. Add styles to `src/styles.css`
4. Test with `npm run dev`

---

## Deploying

Push to `main` → GitHub Actions builds → deploys to GitHub Pages automatically.

Custom domain `lalal.com` configured in repository settings.

---

## Questions?

Open a [discussion](https://github.com/<your-username>/<repo-name>/discussions) or [issue](https://github.com/<your-username>/<repo-name>/issues/new/choose).