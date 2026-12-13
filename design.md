# Design System — Lal Lal

> This document records visual design decisions for Lal Lal. It exists so that (a) future me remembers why I chose this violet, (b) any contributor can match the existing style, and (c) the site stays visually consistent as it grows. Written in plain English — no design tool required.

---

## Design Principles

| Principle | What It Means Visually |
|-----------|------------------------|
| **Trustworthy, not trendy** | Restrained palette, professional typography, generous whitespace. Feels like a polished community platform — familiar, reliable, modern. |
| **Content first, visuals second** | Photography and icons support content, never decorate. Every pixel serves information discovery. |
| **Rural Australian context** | Warmth without kitsch. Deep violet primary (trust, depth), amber accent (warmth, sunlight). Works on patchy connections — light, fast, no heavy imagery. |
| **Accessible by default** | WCAG AA contrast, visible focus states, respects reduced motion, works at 200% zoom, touch targets ≥ 44×44px. |
| **Low maintenance** | Google Fonts (self-hosted in production), CSS variables (one place to change), no framework dependencies. |

---

## Design Tokens (Single Source of Truth)

> **All values live in `src/styles.css` under `:root`.** This table is the reference; the CSS file is the implementation.

### Color Palette

| Token | Hex | Usage | Contrast (on neutral-50) |
|-------|-----|-------|--------------------------|
| `--color-brand-900` | `#3B0D6B` | Headings, logo, primary text | 12.8:1 ✅ |
| `--color-brand-700` | `#5A1A9A` | Links, buttons, active states | 8.1:1 ✅ |
| `--color-brand-500` | `#7A00DF` | Primary buttons, focus rings, key accents | 5.2:1 ✅ |
| `--color-brand-300` | `#B886FF` | Subtle backgrounds, borders, hover | 2.4:1 ⚠️ (large text only) |
| `--color-brand-100` | `#F3EBFF` | Badge backgrounds, highlighted rows | 1.5:1 ❌ (decorative only) |
| `--color-accent-500` | `#F59E0B` | Amber — ratings, warnings, CTAs | 3.8:1 ⚠️ (large text only) |
| `--color-accent-400` | `#FBBF24` | Hover states for amber | 2.7:1 ❌ |
| `--color-accent-100` | `#FEF3C7` | Light amber — hero gradient accent | 1.3:1 ❌ (decorative only) |
| `--color-neutral-900` | `#18181F` | Body text (not pure black) | 13.2:1 ✅ |
| `--color-neutral-700` | `#3F3F4E` | Secondary text, placeholders | 6.8:1 ✅ |
| `--color-neutral-500` | `#6B6B7B` | Muted labels, timestamps | 4.1:1 ⚠️ (large text only) |
| `--color-neutral-300` | `#C4C4D4` | Borders, dividers | — |
| `--color-neutral-100` | `#E8E8F0` | Input backgrounds, subtle separators | — |
| `--color-neutral-50` | `#F4F3F8` | Page background (cool warm white) | — |
| `--color-white` | `#FFFFFF` | Card backgrounds, modal surfaces | 13.2:1 ✅ |
| `--color-success` | `#059669` | Success messages, verified badges | 4.9:1 ✅ |
| `--color-error` | `#DC2626` | Error messages, destructive actions | 5.4:1 ✅ |
| `--color-focus` | `#7A00DF` | Focus rings (visible on all backgrounds) | 5.2:1 ✅ |

> **Contrast key:** ✅ = WCAG AA for body text (4.5:1), ⚠️ = AA for large text only (3:1), ❌ = decorative only.

### Dark Mode Overrides

```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-brand-900: #E8D5FF;   /* Light violet for headings */
    --color-brand-700: #C084FF;   /* Links */
    --color-brand-500: #A855F7;   /* Primary buttons, focus */
    --color-brand-100: #3B0D6B;   /* Badge backgrounds */
    --color-neutral-900: #F4F3F8; /* Body text */
    --color-neutral-700: #C4C4D4; /* Secondary text */
    --color-neutral-500: #9A9AAB; /* Muted labels */
    --color-neutral-300: #5A5A6E; /* Borders */
    --color-neutral-100: #2E2E3E; /* Input backgrounds */
    --color-neutral-50:  #18181F; /* Page background */
    --color-white:     #1F1F2A;   /* Card backgrounds */
    --color-focus:     #C084FF;   /* Focus ring — works on dark */
    --color-accent-100: #3B2A0B;  /* Dark amber — hero gradient accent */
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.2), 0 1px 3px rgba(0,0,0,0.3);
    --shadow-md: 0 4px 12px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2);
    --shadow-lg: 0 12px 32px rgba(0,0,0,0.4), 0 4px 8px rgba(0,0,0,0.2);
    --shadow-xl: 0 20px 48px rgba(0,0,0,0.5), 0 8px 16px rgba(0,0,0,0.3);
  }
}
```

### Typography

| Token | Value | Usage |
|-------|-------|-------|
| `--font-heading` | `'Plus Jakarta Sans', system-ui, ...` | All headings, logo, UI labels — weight 700-800 |
| `--font-body` | `'Figtree', system-ui, ...` | All body text, UI, navigation — weight 400-600 |
| `--font-mono` | `ui-monospace, SFMono-Regular, 'Fira Code', monospace` | Code snippets, URLs |

**Google Fonts:** Load via `<link rel="preconnect">` + `<link rel="stylesheet">` in templates. In production, self-host via `src/static/fonts/`.

**Fluid Type Scale (clamp):**

| Element | CSS | Min → Max |
|---------|-----|-----------|
| `h1` | `clamp(2.25rem, 5.5vw, 3.5rem)` | 36px → 56px |
| `h2` | `clamp(1.75rem, 3.5vw, 2.5rem)` | 28px → 40px |
| `h3` | `clamp(1.25rem, 2.2vw, 1.75rem)` | 20px → 28px |
| `h4` | `clamp(1.1rem, 1.8vw, 1.375rem)` | 17.6px → 22px |
| `body` | `1rem / 1.65` | 16px, line-height 1.65 |
| `small` | `0.875rem` | 14px |

### Spacing Scale

| Token | Value | Px | Usage |
|-------|-------|-----|-------|
| `--space-1` | `0.25rem` | 4px | Icon gaps, tight spacing |
| `--space-2` | `0.5rem` | 8px | Form fields, button padding (sm) |
| `--space-3` | `1rem` | 16px | Base unit — margins, padding |
| `--space-4` | `1.5rem` | 24px | Section gaps, card padding |
| `--space-5` | `2rem` | 32px | Major section separation |
| `--space-6` | `3rem` | 48px | Hero, page margins |
| `--space-7` | `4rem` | 64px | Large section separation |
| `--space-8` | `6rem` | 96px | Hero, major landing sections |

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `6px` | Badges, tags, inputs |
| `--radius-md` | `10px` | Buttons, dropdowns |
| `--radius-lg` | `16px` | Cards, modals, panels |
| `--radius-xl` | `24px` | Featured panels, hero cards |
| `--radius-full` | `9999px` | Pills, badges, step indicators |

### Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(24,24,31,0.04), 0 1px 3px rgba(24,24,31,0.06)` | Cards at rest |
| `--shadow-md` | `0 4px 12px rgba(24,24,31,0.08), 0 2px 4px rgba(24,24,31,0.04)` | Card hover, dropdowns |
| `--shadow-lg` | `0 12px 32px rgba(24,24,31,0.12), 0 4px 8px rgba(24,24,31,0.06)` | Modals, overlays |
| `--shadow-xl` | `0 20px 48px rgba(24,24,31,0.15), 0 8px 16px rgba(24,24,31,0.08)` | Hero, major elevation |

### Layout

| Token | Value | Usage |
|-------|-------|-------|
| `--max-width` | `1120px` | Content column max width (wide pages) |
| `--max-width-narrow` | `720px` | Article/detail max width |
| `--header-height` | `68px` | Fixed header |

### Breakpoints

| Name | Width | Usage |
|------|-------|-------|
| Mobile | `< 560px` | Single column, stacked |
| Tablet | `560px – 899px` | 2-col card grid |
| Desktop | `900px – 1199px` | 3-col grid, sidebar layout |
| Wide | `≥ 1200px` | 4-col grid, max content width constrained |

---

## Component Styles Reference

### Buttons

| Variant | CSS Class | Background | Text | Border | Usage |
|---------|-----------|------------|------|--------|-------|
| Primary | `.btn-primary` | `var(--color-brand-500)` | White | `2px solid var(--color-brand-500)` | Main actions |
| Secondary | `.btn-secondary` | Transparent | `var(--color-brand-700)` | `2px solid var(--color-brand-300)` | Secondary actions |
| Ghost | `.btn-ghost` | Transparent | `var(--color-neutral-700)` | None | Tertiary, low emphasis |
| Outline | `.btn-outline` | Transparent | `var(--color-neutral-900)` | `2px solid var(--color-neutral-300)` | Alternative secondary |
| Destructive | `.btn-danger` | `var(--color-error)` | White | None | Delete, remove |

**Sizes:** `.btn-sm` (0.8125rem), default (0.9375rem), `.btn-lg` (1rem)
**States:** `:hover` lifts + darkens 10%, `:focus-visible` shows `var(--color-focus)` ring, `:disabled` 50% opacity.
**Shape:** Fully rounded (`var(--radius-full)` / 9999px) — MeetingHive signature.

### Cards

```css
.card {
  background: var(--color-white);
  border: 1px solid var(--color-neutral-100);
  border-radius: var(--radius-xl);     /* 16px */
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-normal), box-shadow var(--transition-normal);
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
.card-image { aspect-ratio: 16/10; object-fit: cover; }
.card-content { padding: var(--space-4); display: flex; flex-direction: column; flex: 1; }
```

### Form Inputs

```css
input, select, textarea {
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-neutral-300);
  border-radius: var(--radius-full);   /* Fully rounded like buttons */
  font: inherit;
  font-size: 1rem;
  background: var(--color-white);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: var(--color-brand-500);
  box-shadow: 0 0 0 4px var(--color-brand-100);
}
```

### Badges / Tags

```css
.badge, .tag, .category-badge, .card-category, .card-type-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);   /* Pill shape */
}
.category-badge { background: var(--color-brand-100); color: var(--color-brand-700); }
.tag { background: var(--color-neutral-100); color: var(--color-neutral-700); }
.card-type-badge { background: var(--color-neutral-100); color: var(--color-neutral-500); }
```

### Tables

```css
table { width: 100%; border-collapse: collapse; }
th, td { padding: var(--space-2) var(--space-3); text-align: left; }
th { font-family: var(--font-heading); font-weight: 600; color: var(--color-neutral-700); }
tr { border-bottom: 1px solid var(--color-neutral-100); }
tr:last-child { border-bottom: none; }
```

### Step Indicators (How It Works)

```css
.step-number {
  width: 40px; height: 40px;
  border: 3px solid var(--color-brand-500);
  border-radius: 50%;
  display: flex; align-items: center; justify_content: center;
  font-family: var(--font-heading);
  font-size: 1.25rem; font-weight: 800;
  color: var(--color-brand-500);
  background: var(--color-white);
  margin: 0 auto var(--space-4);
}
```

### Hero (Full-Screen, Minimal)

```css
.hero {
  position: relative;
  min-height: calc(100vh - var(--header-height));
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-white);
  border-bottom: 1px solid var(--color-neutral-100);
  padding: var(--space-8) var(--space-5);
  overflow: hidden;
}

/* Animated gradient background — Microsoft AI inspired */
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(135deg,
    var(--color-brand-100) 0%,
    var(--color-brand-300) 20%,
    var(--color-accent-100) 40%,
    var(--color-brand-300) 60%,
    var(--color-brand-100) 80%,
    var(--color-brand-100) 100%
  );
  background-size: 200% 200%;
  animation: hero-gradient-shift 20s ease-in-out infinite;
  opacity: 0.5;
}

@keyframes hero-gradient-shift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  .hero::before { animation: none; }
}

@media (prefers-color-scheme: dark) {
  .hero::before {
    background: linear-gradient(135deg,
      var(--color-brand-900) 0%,
      var(--color-brand-700) 20%,
      var(--color-accent-100) 40%,
      var(--color-brand-700) 60%,
      var(--color-brand-900) 80%,
      var(--color-brand-900) 100%
    );
    opacity: 0.35;
  }
}

.hero .container { display: flex; flex-direction: column; align-items: center; text-align: center; width: 100%; }
.hero-content { max-width: 800px; width: 100%; }

/* Title — Split across two lines for elegance */
.hero-title-line {
  display: block;
  font-family: var(--font-heading);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--color-neutral-900);
}
.hero-title-line:first-child { font-size: clamp(3rem, 7vw, 5.5rem); }
.hero-title-line:last-child { font-size: clamp(2.5rem, 6vw, 4.5rem); margin-top: -0.1em; }

/* Subtitle — Meaningful, restrained */
.hero-subtitle {
  font-size: clamp(1.125rem, 2vw, 1.375rem);
  line-height: 1.7;
  color: var(--color-neutral-600);
  max-width: 65ch;
  margin: var(--space-5) auto var(--space-8);
  font-weight: 400;
}

/* CTA — Single primary action */
.hero-cta { display: flex; justify-content: center; }
.hero-cta .btn-primary {
  padding: var(--space-4) var(--space-8);
  font-size: 1.0625rem;
  font-weight: 600;
  box-shadow: var(--shadow-md);
}
.hero-cta .btn-primary:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

---

## Layout Patterns

### Page Container

```css
.container {
  width: 100%;
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 var(--space-4);
}
.container-narrow { max-width: var(--max-width-narrow); }
```

### Card Grid (Responsive)

```css
.card-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}
@media (min-width: 560px)  { .card-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 900px)  { .card-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 1200px) { .card-grid { grid-template-columns: repeat(4, 1fr); } }
```

### Detail Page (Main + Sidebar)

```css
.detail-grid {
  display: grid;
  gap: var(--space-5);
}
@media (min-width: 900px) {
  .detail-grid { grid-template-columns: 1fr 340px; align-items: start; }
}
```

### Stats Grid

```css
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
  text-align: center;
}
@media (min-width: 640px) { .stats-grid { grid-template-columns: repeat(4, 1fr); } }
.stats-grid dt {
  font-family: var(--font-heading);
  font-size: clamp(2.5rem, 6vw, 3.5rem);
  font-weight: 800;
  color: var(--color-brand-500);
}
```

---

## Assets

| Asset | Location | Specs |
|-------|----------|-------|
| Logo (icon) | `src/static/logo.svg` | 36×36, single color (currentColor), viewBox 0 0 32 32 |
| Favicon | `src/static/favicon.ico` | 16×16, 32×32, 48×48 |
| Apple touch icon | `src/static/icon-192.png` | 192×192, PNG |
| PWA icon | `src/static/icon-512.png` | 512×512, PNG |
| Social preview | `src/static/og-image.png` | 1200×630, branded |
| Fonts (prod) | `src/static/fonts/` | Plus Jakarta Sans (700, 800), Figtree (400, 500, 600) — WOFF2 |

**Icon style:** Single-weight line icons (if added), matching system font weight. No filled icons.

**Images:** WebP preferred. Max 800px width. Compressed. Alt text required. Aspect ratios: cards 16:10, info cards 4:3, avatars 1:1.

---

## Accessibility Checklist

- [ ] All text meets 4.5:1 contrast (3:1 for large text)
- [ ] Focus visible on all interactive elements (`:focus-visible` ring)
- [ ] Skip link at top of page
- [ ] Semantic HTML: `<header>`, `<main>`, `<nav>`, `<article>`, `<aside>`, `<footer>`
- [ ] Heading hierarchy: one `h1` per page, logical `h2`/`h3` order
- [ ] Form labels associated (`<label for="id">`)
- [ ] ARIA only where HTML insufficient (live region for search results)
- [ ] `prefers-reduced-motion` respected (transitions disabled)
- [ ] Works at 200% browser zoom, no horizontal scroll
- [ ] Touch targets ≥ 44×44px

---

## Changing the Design

### Minor Tweaks (You Can Do)
1. Edit `src/styles.css` `:root` tokens
2. Push → review live
3. Update this file's token tables to match

### New Components (Ask for Help)
1. Describe need: "Need a banner component for emergency notices"
2. Get CSS + template partial
3. Document here

### Rebranding (Structured Process)
1. Update palette in `styles.css` `:root`
2. Update dark mode overrides
3. Verify contrast (use WebAIM Contrast Checker)
4. Update this document
5. Update `technology.md` if design rationale changes

---

## Version History

| Date | Change | Reason |
|------|--------|--------|
| 2026-01-XX | Initial design system | Establish baseline for v1 launch |
| 2026-12-13 | MeetingHive-inspired redesign | Modernize visual language, improve trust signals, richer cards, better hierarchy |
| 2026-12-13 | Hero redesign (Microsoft AI inspired) | Full-screen minimal hero with elegant split title, refined subtitle, single CTA |
| 2026-12-13 | Hero height fix + animated gradient | Fixed 100vh calculation, added subtle animated brand gradient background |

---

## Quick Reference for Contributors

| Need | Edit |
|------|------|
| Change brand color | `styles.css` → `--color-brand-*` tokens |
| Adjust spacing | `styles.css` → `--space-*` tokens |
| Change font | `styles.css` → `--font-heading` / `--font-body` |
| Modify card look | `styles.css` → `.card` rules |
| Change page layout | `styles.css` → layout patterns OR `templates/*.html` |
| Add new page type | Create partial in `templates/partials/`, add to `build.js` |
| Modify hero title/subtitle/CTA | `styles.css` → `.hero`, `.hero-title-line`, `.hero-subtitle`, `.hero-cta` rules |

---

---

## Page Structure Contracts (Immutable)

> **These structures are locked.** When applying visual design inspiration from other sites, **only CSS tokens (colors, spacing, typography, shadows, radii, motion) may change.** The HTML structure, element hierarchy, semantic landmarks, content order, and responsive breakpoints must remain identical.

Each page type has its own structure contract document:

| Page Type | Structure Contract |
|-----------|-------------------|
| **Global Shell** (header, footer, skip link, SW) | [`docs/structure-global-shell.md`](docs/structure-global-shell.md) |
| **Homepage** (`index.html`) | [`docs/structure-homepage.md`](docs/structure-homepage.md) |
| **Directory Pages** (`businesses.html`, `groups.html`, `events.html`) | [`docs/structure-directory.md`](docs/structure-directory.md) |
| **Detail Pages** (Business, Group, Event, Info) | [`docs/structure-detail.md`](docs/structure-detail.md) |
| **404 Page** | [`docs/structure-404.md`](docs/structure-404.md) |
| **Card Partials** (Expert & Service cards) | [`docs/structure-cards.md`](docs/structure-cards.md) |

---

## Visual Design Change Protocol

When an agent is asked to "apply visual inspiration from [reference site]":

### ✅ ALLOWED (Token-Only Changes)
Edit `src/styles.css` `:root` and component rules:
- Color palette (`--color-brand-*`, `--color-neutral-*`, `--color-accent-*`, `--color-focus`)
- Dark mode overrides
- Typography (`--font-heading`, `--font-body`, `--font-mono`, fluid clamp scales)
- Spacing (`--space-1` through `--space-8`)
- Border radius (`--radius-sm` through `--radius-full`)
- Shadows (`--shadow-sm` through `--shadow-xl`)
- Layout tokens (`--max-width`, `--max-width-narrow`, `--header-height`)
- Breakpoint values (mobile/tablet/desktop/wide)
- Component styles: `.btn-*`, `.card`, `.card-expert`, form inputs, badges, tables, step indicators
- Transitions/motion (`--transition-fast`, `--transition-normal`, `prefers-reduced-motion`)

### ❌ FORBIDDEN (Structure Changes)
- Adding/removing/reordering HTML elements in any template
- Changing semantic tags (`section`→`div`, `nav`→`aside`, etc.)
- Changing landmark roles (`aria-label`, `role`, `aria-labelledby`)
- Changing heading hierarchy (h1/h2/h3 order)
- Changing content order within any section
- Adding/removing sections on any page
- Changing responsive breakpoint logic (grid column counts at each breakpoint)
- Changing card partial structure (field order, wrapper elements)
- Moving skip link, breadcrumb, or footer position
- Adding JavaScript behavior (zero-JS constraint)

### Verification Checklist (Agent Must Confirm)
Before returning changes, verify:
- [ ] `npm run build:validate` passes
- [ ] `npm run build` succeeds
- [ ] All 5 page types render without console errors
- [ ] Vanity URLs work: `/<slug>/`, `/groups/<slug>.html`, `/events/<slug>.html`
- [ ] Offline loads (Service Worker caches all pages)
- [ ] Dark mode: all tokens swap correctly, contrast maintained
- [ ] 200% browser zoom: no horizontal scroll, touch targets ≥ 44×44px
- [ ] Heading hierarchy: one h1 per page, logical h2/h3 order
- [ ] Focus visible on all interactive elements
- [ ] `prefers-reduced-motion`: transitions disabled

---

*This document lives alongside `technology.md`. Technology = how it works. Design = how it looks and feels. Both evolve together.*