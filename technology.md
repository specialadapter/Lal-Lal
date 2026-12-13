# Technology Choices — LalLal.com

> This document explains the technical decisions behind LalLal.com in plain language. It's written for anyone — community members, future employers, or curious neighbours — who wants to understand *why* the site works the way it does, without needing a computer science degree.

---

## The short version

LalLal.com is a **static website** — think of it like a printed brochure that gets reprinted automatically whenever something changes. There's no database, no server, no complex machinery behind the scenes. Content lives in plain text files. A simple script turns those files into the website you visit. The whole thing runs on GitHub's free hosting.

This approach keeps costs at **$0/month**, makes the site **fast and reliable** even on patchy rural internet, and means **anyone can contribute** without learning special tools.

---

## How the pieces fit together

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  Plain text files │ ──▶ │  Build script    │ ──▶ │  Static website  │
│  (the content)   │     │  (the compiler)  │     │  (what you see)  │
└──────────────────┘     └──────────────────┘     └────────┬─────────┘
                                                           │
                                                           ▼
                                                  ┌──────────────────┐
                                                  │  GitHub Pages    │
                                                  │  (free hosting)  │
                                                  └──────────────────┘
```

**Three moving parts. That's it.**

---

## 1. Content as plain text (Markdown)

**What it is:** Every business, group, event, and info page is a simple text file with a standard header — like a form filled out in Notepad.

**Why this matters:**
- **No special software needed** — anyone who can type can contribute
- **Complete history built in** — every change tracked, reversible, auditable
- **Zero lock-in** — not tied to any company's platform; the files are yours forever
- **Works offline** — edit on the train, push when you're back online

**Example:** `content/businesses/cafe-mary.md`
```
---
name: "Café Mary"
category: "cafe"
description: "Morning coffee, toasties, and the best vanilla slice in the district."
address: "12 Main St, Lalal VIC 3352"
phone: "+61 3 5555 0123"
hours:
  monday: "7:00–15:00"
  friday: "7:00–19:00"
  saturday: "8:00–14:00"
tags: ["coffee", "breakfast", "wheelchair-accessible"]
last_verified: "2026-01-15"
---
```

---

## 2. Free, reliable hosting (GitHub Pages)

**What it is:** GitHub (the world's largest code platform) hosts static websites for free on their global content delivery network.

**Why this matters:**
- **$0 hosting bill, forever** — no server to rent, patch, or monitor
- **Fast in Australia** — GitHub's Sydney/Melbourne edge servers deliver pages in milliseconds
- **HTTPS and custom domain included** — `lalal.com` works securely out of the box
- **Battle-tested** — the same infrastructure runs millions of sites, including government and enterprise

**Trade-off:** No server-side smarts (databases, user accounts, dynamic search). For a directory of ~200 listings, this is the right call. If we outgrow it, the content files move unchanged to any other platform.

---

## 3. No JavaScript required

**What it is:** The site works entirely with HTML and CSS. No JavaScript is shipped to the browser.

**Why this matters:**
- **Instant** — no scripts to download, parse, or execute
- **Works everywhere** — even on ancient browsers, with JS disabled, or in restricted environments
- **No framework baggage** — no React, Vue, or build tools to go out of date
- **Accessible by default** — semantic HTML works with screen readers, keyboard navigation, reader modes

**Philosophy:** Progressive enhancement taken to its logical conclusion. Core content *is* the site; nothing extra required.

---

## 4. One stylesheet, mobile-first

**What it is:** A single CSS file (~8 KB) that handles all visual design — colours, spacing, typography, layout.

**Why this matters:**
- **Fast** — one request, cached forever
- **Consistent** — design tokens (colours, spacing, type scale) defined in one place
- **Adaptable** — works on a phone, tablet, desktop, or 200% zoom without horizontal scrolling
- **Future-proof** — standard CSS, no framework to abandon or rewrite

---

## 5. Works offline (Service Worker)

**What it is:** A background script that downloads the entire site on your first visit. Subsequent visits load instantly — even with no signal.

**Why this matters:**
- **Rural reality** — patchy mobile data is normal here; the directory should work on the farm, in the hills, at the market
- **Instant repeat visits** — no waiting for assets to download
- **Automatic** — no user action needed; browser handles it

---

## 6. Custom build script (not a framework)

**What it is:** A ~120-line Node.js script that reads the text files, validates every field, and writes the complete website to a `public/` folder.

**Why not a framework (Astro, 11ty, Next.js, etc.)?**
- **Understandable** — one file, no magic; any developer can read and modify it in minutes
- **No version churn** — frameworks release breaking changes yearly; this script only changes when *we* need it to
- **Extensible** — add JSON-LD for SEO, a sitemap, RSS feed, or PDF export without hunting for plugins
- **Migratable** — if we ever need a framework, the content files and logic port in an afternoon

**Validation:** Every listing is checked at build time — missing required fields, invalid dates, duplicate names, coordinates outside Australia. Bad data never reaches the live site.

---

## 7. Automated deployment (GitHub Actions)

**What it is:** When changes are pushed to the main branch, GitHub automatically runs the build script and publishes the result.

**Why this matters:**
- **Zero manual steps** — push → live in ~2 minutes
- **Visible** — build logs public; red badge on README if something breaks
- **Free** — included with the repository
- **Atomic** — the old site stays live until the new one builds successfully

---

## What we deliberately left out (and why)

| Feature | Reason |
|---------|--------|
| **Analytics / tracking** | Privacy principle — no visitor surveillance |
| **Cookies / accounts** | Barrier to access; not needed for a directory |
| **Comments / reviews** | Moderation burden; not core to "what's here" |
| **Map / geolocation** | Adds complexity & weight; static map links suffice for v1 |
| **CMS admin UI** | Markdown + Git *is* the CMS; visual editors can layer on later |
| **TypeScript** | Build script is small & validated; TypeScript adds complexity for marginal gain here |

---

## Migration paths (if needs change)

| If we need… | We can move to… | Effort |
|-------------|-----------------|--------|
| Server-side search / large dataset | Astro + SQLite (Turso) or PostgreSQL (Neon) | ~1 day |
| User submissions / forms | Netlify Functions / Cloudflare Workers | ~half day |
| Australian data residency | Cloudflare Pages + Workers (Sydney POPs) | ~half day |
| Visual editor for non-technical editors | Decap CMS (Git-backed, free) | ~2 hours |
| Dynamic pages / ISR | Next.js on Vercel | ~1 day |
| More bandwidth / global CDN | Cloudflare Pages or Netlify | ~1 hour |

**Key point:** The content stays in Markdown. The generator swaps; the data doesn't.

---

## Performance targets (v1)

| Metric | Target | Why it matters |
|--------|--------|----------------|
| Page load (3G mobile) | < 2.5 seconds | Usable on rural connections |
| Interactive (3G mobile) | < 3.5 seconds | Works fast |
| Total page weight (gzipped) | < 50 KB | Loads on any connection |
| Lighthouse score (all categories) | ≥ 90 | Accessible, fast, best practice |

---

## Security & privacy by design

- **No secrets in code** — GitHub Pages needs no API keys
- **No user data processed** — nothing to leak
- **Content Security Policy** — browsers only load our own scripts/styles
- **Dependabot alerts** — automatic notifications for vulnerable dependencies
- **HTTPS everywhere** — enforced by GitHub Pages

---

## Dependencies (development only)

| Tool | Purpose | Size |
|------|---------|------|
| Zod | Validates every listing's data | ~100 KB |
| gray-matter | Reads the front-matter headers | ~50 KB |
| date-fns | Formats dates reliably | ~200 KB |
| Workbox | Generates the offline service worker | ~500 KB |
| serve-handler + chokidar | Local dev server with live reload | ~2 MB |

**Total install:** ~15 MB. **Zero runtime dependencies** — nothing ships to users except the website itself.

---

## For the technically curious

| Layer | Choice | Professional rationale |
|-------|--------|------------------------|
| Content | Markdown + YAML front-matter | Git-native, portable, reviewable, zero barrier to contribution |
| Hosting | GitHub Pages + custom domain | Free, reliable, zero ops, Australian edge presence |
| Interactivity | None (static HTML) | Zero JS, works everywhere, no framework churn |
| Styling | Single CSS file, custom properties | Performant, maintainable, design tokens in one place |
| Offline | Workbox service worker | Industry standard, handles cache lifecycle correctly |
| Build | Custom Node script + Zod validation | Understandable, extensible, fast, framework-agnostic |
| CI/CD | GitHub Actions | Free, visible, atomic deploys, integrated with hosting |
| Data integrity | Zod schemas at build time | Fail fast, clear errors, impossible to deploy invalid data |

---

## TL;DR for decision-makers

| Concern | How it's addressed |
|---------|-------------------|
| **Cost** | $0/month hosting, zero server maintenance |
| **Reliability** | GitHub's global CDN, 99.9%+ uptime, no single point of failure |
| **Rural connectivity** | Offline-first, < 50 KB page weight, works on 2G |
| **Privacy** | No analytics, cookies, tracking, or user accounts |
| **Maintainability** | 3 core technologies, no framework lock-in, documented decisions |
| **Portability** | Content in plain text — move anywhere in hours |
| **Community contribution** | Issue templates → no Git/Markdown knowledge required |
| **Transparency** | All work public on GitHub; permanent audit trail |
| **Learning value** | Demonstrates modern static-site architecture, CI/CD, accessibility, performance |

---

*This document evolves. When a decision changes, it's updated here — not just in code.*