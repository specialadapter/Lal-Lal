# Design System — LalLal.com

> This document records visual design decisions for LalLal.com. It exists so that (a) future me remembers why I chose this green, (b) any contributor can match the existing style, and (c) the site stays visually consistent as it grows. Written in plain English — no design tool required.

---

## Design Principles

| Principle | What It Means Visually |
|-----------|------------------------|
| **Trustworthy, not trendy** | Restrained palette, system fonts, generous whitespace. Feels like a community noticeboard — familiar, reliable. |
| **Content first** | No decorative chrome. Every pixel serves information. |
| **Rural Australian context** | Earthy tones (eucalyptus, warm cream, charcoal). Works on patchy connections — light, fast, no heavy imagery. |
| **Accessible by default** | WCAG AA contrast, visible focus states, respects reduced motion, works at 200% zoom. |
| **Low maintenance** | System fonts (no font files), CSS variables (one place to change), no framework dependencies. |

---

## Design Tokens (Single Source of Truth)

> **All values live in `src/styles.css` under `:root`.** This table is the reference; the CSS file is the implementation.

### Color Palette

| Token | Hex | Usage | Contrast (on cream) |
|-------|-----|-------|---------------------|
| `--color-brand-900` | `#1B4332` | Headings, logo, primary text | 12.6:1 ✅ |
| `--color-brand-700` | `#2D6A4F` | Links, buttons, active states | 7.2:1 ✅ |
| `--color-brand-500` | `#40916C` | Hover, secondary accents | 4.8:1 ✅ |
| `--color-brand-300` | `#74C69D` | Subtle backgrounds, borders | 2.1:1 ⚠️ (large text only) |
| `--color-brand-100` | `#D8F3DC` | Badge backgrounds, highlighted rows | 1.3:1 ❌ (decorative only) |
| `--color-accent-500` | `#B8965A` | Muted gold — featured, warnings | 3.9:1 ⚠️ (large text only) |
| `--color-neutral-900` | `#2D2D2D` | Body text (not pure black) | 10.2:1 ✅ |
| `--color-neutral-700` | `#5A5A5A` | Secondary text, placeholders | 5.4:1 ✅ |
| `--color-neutral-500` | `#8A8A8A` | Muted labels, timestamps | 3.2:1 ⚠️ (large text only) |
| `--color-neutral-300` | `#C8C8C8` | Borders, dividers | — |
| `--color-neutral-100` | `#E8E8E8` | Input backgrounds, subtle separators | — |
| `--color-neutral-50` | `#F5F0E8` | Page background (warm cream) | — |
| `--color-white` | `#FFFFFF` | Card backgrounds, modal surfaces | 12.6:1 ✅ |
| `--color-error` | `#C0392B` | Error messages, destructive actions | 5.1:1 ✅ |
| `--color-focus` | `#F39C12` | Focus rings (visible on all backgrounds) | 3.1:1 ✅ |

> **Contrast key:** ✅ = WCAG AA for body text (4.5:1), ⚠️ = AA for large text only (3:1), ❌ = decorative only.

### Dark Mode Overrides

```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-brand-900: #D8F3DC;   /* Light green for headings */
    --color-brand-700: #74C69D;   /* Links */
    --color-brand-500: #40916C;   /* Hover */
    --color-brand-100: #1B4332;   /* Badge backgrounds */
    --color-neutral-900: #F0F0F5; /* Body text */
    --color-neutral-50:  #181828; /* Page background */
    --color-white:     #1E1E30;   /* Card backgrounds */
    --color-focus:     #F39C12;   /* Unchanged — works on dark */
  }
}
```

### Typography

| Token | Value | Usage |
|-------|-------|-------|
| `--font-sans` | `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` | All text — no font files, instant load |
| `--font-mono` | `ui-monospace, SFMono-Regular, 'Fira Code', monospace` | Code snippets, URLs |

**Fluid Type Scale (clamp):**

| Element | CSS | Min → Max |
|---------|-----|-----------|
| `h1` | `clamp(2rem, 5vw, 3rem)` | 32px → 48px |
| `h2` | `clamp(1.5rem, 3vw, 2rem)` | 24px → 32px |
| `h3` | `clamp(1.25rem, 2vw, 1.5rem)` | 20px → 24px |
| `body` | `1rem / 1.6` | 16px, line-height 1.6 |
| `small` | `0.875rem` | 14px |

### Spacing Scale

| Token | Value | Px | Usage |
|-------|-------|-----|-------|
| `--space-1` | `0.25rem` | 4px | Icon gaps, tight spacing |
| `--space-2` | `0.5rem` | 8px | Form fields, button padding |
| `--space-3` | `1rem` | 16px | Base unit — margins, padding |
| `--space-4` | `1.5rem` | 24px | Section gaps, card padding |
| `--space-5` | `2rem` | 32px | Major section separation |
| `--space-6` | `3rem` | 48px | Hero, page margins |

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `4px` | Badges, tags, inputs |
| `--radius-md` | `8px` | Buttons, cards, dropdowns |
| `--radius-lg` | `12px` | Modals, featured panels |

### Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Cards at rest |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,0.08)` | Card hover, dropdowns |
| `--shadow-lg` | `0 8px 24px rgba(0,0,0,0.12)` | Modals, overlays |

### Layout

| Token | Value | Usage |
|-------|-------|-------|
| `--max-width` | `720px` | Content column max width |
| `--header-height` | `60px` | Fixed header |

### Breakpoints

| Name | Width | Usage |
|------|-------|-------|
| Mobile | `< 480px` | Single column, stacked |
| Tablet | `480px – 767px` | 2-col card grid |
| Desktop | `768px – 1023px` | 3-col grid, sidebar layout |
| Wide | `≥ 1024px` | Max content width constrained |

---

## Component Styles Reference

### Buttons

| Variant | CSS Class | Background | Text | Border | Usage |
|---------|-----------|------------|------|--------|-------|
| Primary | `.btn-primary` | `var(--color-brand-700)` | White | None | Main actions |
| Secondary | `.btn-secondary` | Transparent | `var(--color-brand-700)` | `2px solid currentColor` | Secondary actions |
| Ghost | `.btn-ghost` | Transparent | `var(--color-neutral-700)` | None | Tertiary, low emphasis |
| Destructive | `.btn-danger` | `var(--color-error)` | White | None | Delete, remove |

**States:** `:hover` darkens 10%, `:focus-visible` shows `var(--color-focus)` ring, `:disabled` 50% opacity.

### Cards

```css
.card {
  background: var(--color-white);
  border: 1px solid var(--color-neutral-100);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-fast), transform var(--transition-fast);
}
.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}
```

### Form Inputs

```css
input, select, textarea {
  padding: var(--space-2) var(--space-3);
  border: 2px solid var(--color-neutral-300);
  border-radius: var(--radius-md);
  font: inherit;
  background: var(--color-white);
}
input:focus { border-color: var(--color-brand-500); }
```

### Badges / Tags

```css
.badge, .tag, .category-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}
.category-badge { background: var(--color-brand-100); color: var(--color-brand-700); }
.tag { background: var(--color-neutral-100); color: var(--color-neutral-700); }
```

### Tables

```css
table { width: 100%; border-collapse: collapse; }
th, td { padding: var(--space-1) var(--space-2); text-align: left; }
th { font-weight: 600; color: var(--color-neutral-700); }
tr:nth-child(even) { background: var(--color-neutral-50); }
```

---

## Layout Patterns

### Page Container
```css
.container {
  width: 100%;
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 var(--space-3);
}
```

### Directory Page (Sidebar + Results)
```css
.directory-layout {
  display: grid;
  gap: var(--space-4);
}
@media (min-width: 768px) {
  .directory-layout { grid-template-columns: 220px 1fr; }
}
```

### Card Grid (Responsive)
```css
.card-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
}
@media (min-width: 480px)  { .card-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 768px)  { .card-grid { grid-template-columns: repeat(3, 1fr); } }
```

### Detail Page (Main + Sidebar)
```css
.detail-grid {
  display: grid;
  gap: var(--space-4);
}
@media (min-width: 768px) {
  .detail-grid { grid-template-columns: 1fr 280px; }
}
```

---

## Assets

| Asset | Location | Specs |
|-------|----------|-------|
| Logo (icon) | `src/static/logo.svg` | 32×32, single color (currentColor), viewBox 0 0 32 32 |
| Favicon | `src/static/favicon.ico` | 16×16, 32×32, 48×48 |
| Apple touch icon | `src/static/icon-192.png` | 192×192, PNG |
| PWA icon | `src/static/icon-512.png` | 512×512, PNG |
| Social preview | `src/static/og-image.png` | 1200×630, branded |

**Icon style:** Single-weight line icons (if added), matching system font weight. No filled icons.

**Images:** WebP preferred. Max 800px width. Compressed. Alt text required.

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

---

## Quick Reference for Contributors

| Need | Edit |
|------|------|
| Change brand color | `styles.css` → `--color-brand-*` tokens |
| Adjust spacing | `styles.css` → `--space-*` tokens |
| Change font | `styles.css` → `--font-sans` |
| Modify card look | `styles.css` → `.card` rules |
| Change page layout | `styles.css` → layout patterns OR `templates/*.html` |
| Add new page type | Create partial in `templates/partials/`, add to `build.js` |

---

*This document lives alongside `technology.md`. Technology = how it works. Design = how it looks and feels. Both evolve together.*