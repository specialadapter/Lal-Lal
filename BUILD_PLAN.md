# Lal Lal — Consolidated Build Plan

**Status:** Ready to implement  
**Total files:** 41  
**Approach:** Custom Node build → GitHub Pages (static, no search, homepage = directory)

---

## Project Vision

Community directory for **Lalal, Victoria** — businesses, groups, events + evergreen history pages. Static site on GitHub Pages ($0 hosting). Vanity URLs (`/fencing/`, `/falls/`). Offline-first. No tracking. Community contributions via GitHub Issue templates (no Git/Markdown knowledge required). Design system + tech choices documented in plain English.

---

## URL Structure

| Content Type | Source | Output | Live URL |
|--------------|--------|--------|----------|
| Homepage | `src/templates/index.html` | `public/index.html` | `lallal.com/` |
| Businesses listing | `src/templates/directory.html` | `public/businesses.html` | `lallal.com/businesses.html` |
| Groups listing | `src/templates/directory.html` | `public/groups.html` | `lallal.com/groups.html` |
| Events listing | `src/templates/directory.html` | `public/events.html` | `lallal.com/events.html` |
| **Business (vanity)** | `content/businesses/*.md` | `public/<slug>/index.html` | `lallal.com/<slug>/` |
| Business (reserved) | `content/businesses/*.md` | `public/businesses/<slug>.html` | `lallal.com/businesses/<slug>.html` |
| Group | `content/groups/*.md` | `public/groups/<slug>.html` | `lallal.com/groups/<slug>.html` |
| Event | `content/events/*.md` | `public/events/<slug>.html` | `lallal.com/events/<slug>.html` |
| **Info page (vanity)** | `content/info/*.md` | `public/<slug>/index.html` | `lallal.com/<slug>/` |
| Sitemap | Generated | `public/sitemap.xml` | `lallal.com/sitemap.xml` |
| Service Worker | `src/sw.js` + Workbox | `public/sw.js` | `lallal.com/sw.js` |

**Reserved slugs (fallback to `/businesses/`):** `businesses`, `groups`, `events`, `search`, `api`, `admin`, `assets`, `static`, `images`, `css`, `js`, `fonts`, `favicon.ico`, `manifest.webmanifest`, `sw.js`, `search-index.json`, `sitemap.xml`, `robots.txt`, `CNAME`, `404.html`, `index.html`, `falls`, `railway`, `mining`, `reservoir`.

---

## Repository Structure

```
├── content/
│   ├── businesses/
│   ├── groups/
│   ├── events/
│   └── info/
├── src/
│   ├── build.js
│   ├── styles.css
│   ├── sw.js
│   └── templates/
│       ├── index.html
│       ├── directory.html
│       ├── detail.html
│       ├── 404.html
│       └── partials/
│           ├── card.html
│           ├── business-detail.html
│           ├── group-detail.html
│           ├── event-detail.html
│           └── info-detail.html
├── scripts/
│   └── new-listing.js
├── public/                      (generated, committed)
├── .github/
│   ├── workflows/deploy.yml
│   └── ISSUE_TEMPLATE/
│       ├── add-listing.yml
│       ├── update-listing.yml
│       ├── remove-listing.yml
│       ├── general-feedback.yml
│       └── config.yml
├── .opencode/
│   └── prompts/
│       ├── add-listing.md
│       ├── update-design.md
│       ├── fix-build-error.md
│       └── new-info-page.md
├── package.json
├── workbox-config.js
├── technology.md
├── design.md
├── AGENTS.md
├── DECISIONS.md
├── CHANGELOG.md
├── README.md
├── CONTRIBUTING.md
├── LICENSE
├── .gitignore
└── .gitmessage
```

---

## Content Schemas (Validated at Build via Zod)

### Base Fields (all types)
```yaml
name: string (required, unique per type)
category: string (required, enum per type)
description: string (required, min 10 chars)
type: "business" | "group" | "event" | "info" (required, literal)
tags: string[] (optional)
last_verified: "YYYY-MM-DD" (optional)
coordinates: [lat, lon] (optional, validated AU bounds)
```

### Business (`content/businesses/`)
```yaml
category: cafe | restaurant | pub | accommodation | retail | farm-gate | health | professional | trades | automotive | other
address, phone, email, website: optional
hours: { monday: "7:00–15:00", ... } (optional)
```

### Group (`content/groups/`)
```yaml
category: community | sport | arts | environment | health-support | education | seniors | youth | emergency | other
address, phone, email, website: optional
meeting_time, meeting_location, contact_person: optional
```

### Event (`content/events/`)
```yaml
category: market | workshop | fundraiser | festival | meetup | class | performance | other
date: "YYYY-MM-DD" (required)
end_date, start_time, end_time: optional
location: string (required)
cost, booking_required, booking_url, recurring: optional
```

### Info (`content/info/`)
```yaml
category: natural-feature | heritage | infrastructure | cultural
location: string (general area)
```

---

## Evergreen Info Pages (SEO + Community Value)

| Page | Slug | Folder | Key Sources |
|------|------|--------|-------------|
| Lal Lal Falls | `falls` | `public/falls/index.html` | Parks Victoria, Geoscience Australia, VICNAMES |
| Lal Lal Railway Station | `railway` | `public/railway/index.html` | Victorian Heritage Database, Rail Geelong, PTV |
| Lal Lal Mining History | `mining` | `public/mining/index.html` | VHR (Blast Furnace H1382), Earth Resources Victoria |
| Lal Lal Reservoir | `reservoir` | `public/reservoir/index.html` | Central Highlands Water, DEECA, VFA |

**Editorial rule:** Every factual claim → `[source]` link. No unattributed assertions.

---

## Technology Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Content | Markdown + YAML front-matter | Git-native, portable, zero barrier |
| Hosting | GitHub Pages + custom domain | Free, reliable, Australian edge |
| Interactivity | **None** (static HTML only) | Works without JS, simpler, faster |
| Styling | Single CSS file, custom properties | Performant, maintainable, design tokens in one place |
| Offline | Workbox Service Worker | Industry standard, rural connectivity |
| Build | Custom Node script + Zod | ~120 lines, understandable, extensible |
| CI/CD | GitHub Actions | Free, visible logs, atomic deploys |
| Validation | Zod schemas at build time | Fail fast, clear errors |

**Dependencies (dev only):** `zod`, `gray-matter`, `date-fns`, `workbox-cli`, `serve-handler`, `chokidar`, `zx` (~15 MB). **Zero runtime deps.**

---

## Design System (from `design.md`)

### Color Palette
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-brand-900` | `#1B4332` | Headings, logo, primary text |
| `--color-brand-700` | `#2D6A4F` | Links, buttons, active states |
| `--color-brand-500` | `#40916C` | Hover, secondary accents |
| `--color-brand-300` | `#74C69D` | Subtle backgrounds, borders |
| `--color-brand-100` | `#D8F3DC` | Badge backgrounds |
| `--color-accent-500` | `#B8965A` | Muted gold — featured, warnings |
| `--color-neutral-900` | `#2D2D2D` | Body text |
| `--color-neutral-50` | `#F5F0E8` | Page background (warm cream) |
| `--color-white` | `#FFFFFF` | Card backgrounds |

### Typography
- **Font:** System UI stack (no font files)
- **Fluid type:** `clamp()` for headings, `1rem/1.6` body

### Spacing Scale
`--space-1: 0.25rem` → `--space-6: 3rem`

### Border Radius
`--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`

### Layout
- **Max width:** `720px`
- **Breakpoints:** 480px, 768px, 1024px
- **Grid:** CSS Grid + Flexbox, mobile-first

---

## Homepage Structure (No Search)

```
Hero → Tagline
├── Businesses & Services (6 featured cards + "View all 23")
├── Community Groups (6 featured cards + "View all 12")
├── Upcoming Events (6 featured cards + "View all 8")
└── Discover Lal Lal (4 info page cards: Falls, Railway, Mining, Reservoir)
```

**Every page linked from homepage. No search, no filters, no JS required.**

---

## Community Contribution Flow

1. Visitor clicks **Issues → New issue** → sees 4 templates
2. Fills structured form (Add / Update / Remove / Feedback)
3. You get labeled issue with all data
4. You verify, create/edit Markdown file, commit
5. Push → GitHub Actions builds → live in ~2 min
6. Close issue with `Fixes #123` → auto-closes

---

## Implementation Order

```bash
# 1. Create folder structure
mkdir -p content/{businesses,groups,events,info} \
         src/templates/partials scripts \
         .github/workflows .github/ISSUE_TEMPLATE \
         .opencode/prompts

# 2. Write all 41 files to their paths
#    → Update <your-username>/<repo-name> placeholders

# 3. Install & verify locally
npm ci
npm run build          # → public/ generated
npm run dev            # → http://localhost:3000

# 4. Configure git commit template
git config commit.template .gitmessage

# 5. Push to GitHub
git init
git add .
git commit -m "feat: initial Lal Lal directory with info pages, design system, AI guides"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main

# 6. Enable GitHub Pages (Settings → Pages → Source: GitHub Actions)
# 7. Configure DNS (A records + CNAME for lallal.com, lallal.com.au redirect)
# 8. Verify live
```

---

## File Checklist (41 Files)

### Content (7)
- [ ] `content/businesses/example-cafe.md`
- [ ] `content/groups/example-landcare.md`
- [ ] `content/events/example-market.md`
- [ ] `content/info/falls.md`
- [ ] `content/info/railway.md`
- [ ] `content/info/mining.md`
- [ ] `content/info/reservoir.md`

### Build System (3)
- [ ] `src/build.js`
- [ ] `src/styles.css`
- [ ] `src/sw.js`

### Templates (9)
- [ ] `src/templates/index.html`
- [ ] `src/templates/directory.html`
- [ ] `src/templates/detail.html`
- [ ] `src/templates/404.html`
- [ ] `src/templates/partials/card.html`
- [ ] `src/templates/partials/business-detail.html`
- [ ] `src/templates/partials/group-detail.html`
- [ ] `src/templates/partials/event-detail.html`
- [ ] `src/templates/partials/info-detail.html`

### Scripts (1)
- [ ] `scripts/new-listing.js`

### CI/CD (1)
- [ ] `.github/workflows/deploy.yml`

### Issue Templates (5)
- [ ] `.github/ISSUE_TEMPLATE/add-listing.yml`
- [ ] `.github/ISSUE_TEMPLATE/update-listing.yml`
- [ ] `.github/ISSUE_TEMPLATE/remove-listing.yml`
- [ ] `.github/ISSUE_TEMPLATE/general-feedback.yml`
- [ ] `.github/ISSUE_TEMPLATE/config.yml`

### AI Guidance (6)
- [ ] `AGENTS.md`
- [ ] `.opencode/prompts/add-listing.md`
- [ ] `.opencode/prompts/update-design.md`
- [ ] `.opencode/prompts/fix-build-error.md`
- [ ] `.opencode/prompts/new-info-page.md`
- [ ] `.gitmessage`

### Documentation (6)
- [ ] `README.md`
- [ ] `technology.md`
- [ ] `design.md`
- [ ] `CONTRIBUTING.md`
- [ ] `DECISIONS.md`
- [ ] `CHANGELOG.md`

### Config (4)
- [ ] `package.json`
- [ ] `workbox-config.js`
- [ ] `LICENSE`
- [ ] `.gitignore`

---

## Next Step

**Start writing files.** I'll create the folder structure and write all 41 files in dependency order.