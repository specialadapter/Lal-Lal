# Global Page Shell Structure Contract

> **Immutable structure shared by ALL pages (except 404)**

## Complete Page Shell

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="{{description}}">
  <title>{{title}}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap">
  <link rel="stylesheet" href="{{basePath}}/styles.css">
  <link rel="manifest" href="{{basePath}}/manifest.webmanifest">
  <link rel="icon" href="{{basePath}}/favicon.ico">
  <meta name="theme-color" content="#7a00df">
  {{#if canonicalUrl}}<link rel="canonical" href="{{canonicalUrl}}">{{/if}}
</head>
<body>
  <a href="#main" class="skip-link">Skip to main content</a>

  <!-- Header — Exact 3-column layout -->
  <header class="site-header">
    <div class="container">
      <div class="header-left">
        <a href="{{basePath}}/" class="logo" aria-label="Lal Lal home">
          <svg class="logo-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 2L4 8v16l12 6 12-6V8L16 2zm0 2.5L25.5 9 16 14.5 6.5 9 16 4.5z"/></svg>
          <span class="logo-text">Lal Lal</span>
        </a>
      </div>
      <nav class="header-center main-nav" aria-label="Main navigation">
        <a href="{{basePath}}/businesses.html">Businesses</a>
        <a href="{{basePath}}/groups.html">Groups</a>
        <a href="{{basePath}}/events.html">Events</a>
      </nav>
      <div class="header-right header-cta">
        <a href="https://github.com/specialadapter/Lal-Lal/issues/new/choose" class="btn btn-primary" target="_blank" rel="noopener">Add Listing</a>
      </div>
    </div>
  </header>

  <main id="main" class="main-content">
    <!-- PAGE-SPECIFIC CONTENT INJECTED HERE -->
  </main>

  <!-- Footer — Exact 4-column grid -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="{{basePath}}/" class="footer-logo" aria-label="Lal Lal home">
            <svg class="logo-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 2L4 8v16l12 6 12-6V8L16 2zm0 2.5L25.5 9 16 14.5 6.5 9 16 4.5z"/></svg>
            <span class="logo-text">Lal Lal</span>
          </a>
          <p class="footer-tagline">Community directory for Lalal, Victoria — run by locals, for locals. Fast, offline-capable, no tracking.</p>
          <nav class="footer-social" aria-label="Social links">
            <a href="https://github.com/specialadapter/Lal-Lal" aria-label="GitHub"><svg>…</svg></a>
            <a href="#" aria-label="Twitter"><svg>…</svg></a>
          </nav>
        </div>
        <nav class="footer-column" aria-label="Businesses">
          <h3 class="footer-heading">Businesses</h3>
          <ul class="footer-links">
            <li><a href="{{basePath}}/businesses.html">All Businesses</a></li>
            <li><a href="{{basePath}}/businesses.html?category=cafe">Cafés &amp; Restaurants</a></li>
            <li><a href="{{basePath}}/businesses.html?category=accommodation">Accommodation</a></li>
            <li><a href="{{basePath}}/businesses.html?category=retail">Retail &amp; Farm Gate</a></li>
            <li><a href="{{basePath}}/businesses.html?category=health">Health &amp; Professional</a></li>
            <li><a href="{{basePath}}/businesses.html">All Businesses</a></li>
          </ul>
        </nav>
        <nav class="footer-column" aria-label="Community">
          <h3 class="footer-heading">Community</h3>
          <ul class="footer-links">
            <li><a href="{{basePath}}/groups.html">Community Groups</a></li>
            <li><a href="{{basePath}}/events.html">Events Calendar</a></li>
            <li><a href="{{basePath}}/groups.html?category=sport">Sport &amp; Recreation</a></li>
            <li><a href="{{basePath}}/groups.html?category=arts">Arts &amp; Culture</a></li>
            <li><a href="{{basePath}}/groups.html?category=environment">Environment</a></li>
          </ul>
        </nav>
        <nav class="footer-column" aria-label="Discover">
          <h3 class="footer-heading">Discover Lal Lal</h3>
          <ul class="footer-links">
            <li><a href="{{basePath}}/falls/">Lal Lal Falls</a></li>
            <li><a href="{{basePath}}/railway/">Railway Station</a></li>
            <li><a href="{{basePath}}/mining/">Mining History</a></li>
            <li><a href="{{basePath}}/reservoir/">Lal Lal Reservoir</a></li>
          </ul>
        </nav>
      </div>
      <div class="footer-bottom">
        <p>Built with care for the Lalal community. <a href="https://github.com/specialadapter/Lal-Lal">View source on GitHub</a> · <a href="{{basePath}}/LICENSE">MIT licensed</a></p>
        <nav class="footer-legal" aria-label="Legal">
          <a href="#">Terms of Use</a>
          <a href="#">Privacy Policy</a>
        </nav>
      </div>
    </div>
  </footer>

  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('{{basePath}}/sw.js').catch(() => {});
    }
  </script>
</body>
</html>
```

## Immutable Rules

| Component | Rule |
|-----------|------|
| **Skip link** | First focusable element: `<a href="#main" class="skip-link">` |
| **Header** | 3-column flex: `.header-left` (logo) \| `.header-center` (nav) \| `.header-right` (CTA) — order fixed |
| **Logo** | SVG + text, linked to home, `aria-label="Lal Lal home"` |
| **Main nav** | Exactly 3 links: Businesses, Groups, Events — no additions/removals |
| **Header CTA** | Single "Add Listing" button (`.btn-primary`), external link to GitHub issues |
| **Main** | `<main id="main" class="main-content">` — page content injected here |
| **Footer** | 4-column grid: brand + 3 nav columns (Businesses, Community, Discover) |
| **Footer brand** | Logo + tagline + social links (GitHub, Twitter) |
| **Footer columns** | Each: `<nav class="footer-column">` with h3 + `<ul class="footer-links">` |
| **Footer bottom** | Attribution + GitHub link + license + legal links (Terms, Privacy) |
| **Service Worker** | Inline script at `</body>` — registers `{{basePath}}/sw.js` — never move/remove |

## 404 Page Exceptions

The 404 page (`templates/404.html`) uses a **minimal shell**:
- Header: logo only (no nav, no CTA)
- Footer: single line only (no grid)
- No Service Worker script

---

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:

### Header
- Background, border, height (`--header-height`)
- Logo: icon color, text typography, spacing
- Nav: link typography, spacing, hover/active states
- CTA button: via `.btn-primary` tokens

### Footer
- Background, border-top
- Grid: column widths, gaps, responsive stacking
- Brand: logo styling, tagline typography, social icon styling
- Columns: heading typography, link typography, spacing
- Bottom: text styling, legal link styling

### Skip Link
- Positioning, visibility (hidden until focus), styling

### Service Worker
- No visual changes (script only)

### Fonts
- Loaded via `<link>` in `<head>` — can self-host in production by changing href to local paths
- Font families defined in `--font-heading` / `--font-body` tokens