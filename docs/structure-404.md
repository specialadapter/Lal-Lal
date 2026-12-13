# 404 Page Structure Contract

> **Immutable structure for `templates/404.html` → `public/404.html`**

## Template Structure

```html
<header class="site-header">
  <div class="container">
    <a href="{{basePath}}/" class="logo">…</a>
  </div>
</header>
<main class="main-content" style="text-align:center;padding:4rem 1rem;">
  <h1>404 — Not found</h1>
  <p>That page doesn't exist. Maybe the business moved, or the URL was mistyped.</p>
  <p>
    <a href="{{basePath}}/businesses.html" class="btn btn-primary">Browse businesses</a>
    <a href="{{basePath}}/" class="btn btn-secondary">Go home</a>
  </p>
</main>
<footer class="site-footer"><div class="container"><p>Lal Lal community directory</p></div></footer>
```

## Immutable Rules

| Rule | Detail |
|------|--------|
| **Header** | Minimal: logo only (no nav, no CTA) |
| **Main content** | Centered: h1 → p → 2 buttons (primary + secondary) |
| **Buttons** | "Browse businesses" (primary) + "Go home" (secondary) — order fixed |
| **Footer** | Minimal: single line text only |
| **No Service Worker script** | Unlike other pages, no inline SW registration |

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:
- Header logo styling
- Main content: h1 size/color, paragraph styling, button styling (via `.btn-*` tokens)
- Footer text styling
- Padding/spacing via `--space-*` tokens
- Colors via `--color-*` tokens