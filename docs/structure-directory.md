# Directory Pages Structure Contract

> **Immutable structure for `templates/directory.html` → `public/businesses.html`, `public/groups.html`, `public/events.html`**

## Template Structure

```html
<main id="main" class="main-content">
  <div class="directory-layout">
    <!-- Sidebar (left on desktop, collapsible mobile) -->
    <aside class="directory-sidebar" aria-label="Filters">
      <div class="filter-section">
        <h3 class="filter-heading">Categories</h3>
        <div class="filter-options">{{categories}}</div>
      </div>
      <div class="filter-section">
        <h3 class="filter-heading">Sort by</h3>
        <div class="filter-options">
          <label class="filter-option">
            <input type="radio" name="sort" value="name" checked> Name (A–Z)
          </label>
          <label class="filter-option">
            <input type="radio" name="sort" value="rating"> Highest Rated
          </label>
          <label class="filter-option">
            <input type="radio" name="sort" value="reviews"> Most Reviews
          </label>
          <label class="filter-option">
            <input type="radio" name="sort" value="recent"> Recently Added
          </label>
        </div>
      </div>
    </aside>

    <!-- Results (right on desktop, full-width mobile) -->
    <div class="directory-results">
      <header class="page-header">
        <div class="container">
          <h1>{{pageTitle}}</h1>
          <p class="page-description">{{pageDescription}}</p>
        </div>
      </header>

      <div class="container">
        <div class="results-header">
          <span class="results-count">{{count}} results</span>
          <div class="results-sort">
            <select aria-label="Sort results">
              <option value="name" selected>Name (A–Z)</option>
              <option value="rating">Highest Rated</option>
              <option value="reviews">Most Reviews</option>
              <option value="recent">Recently Added</option>
            </select>
          </div>
        </div>

        <div class="card-grid" role="list">{{cards}}</div>
      </div>
    </div>
  </div>
</main>
```

## Immutable Rules

| Rule | Detail |
|------|--------|
| **Layout** | Two-column: sidebar (filters) + results — sidebar collapses on mobile (`< 900px`) |
| **Sidebar order** | Categories (checkboxes) → Sort by (radio buttons) — fixed order |
| **Page header** | h1 + description — always present |
| **Results header** | Count + desktop sort select (mirrors sidebar sort options) |
| **Card grid** | `.card-grid` — groups use `card-expert` partial, businesses/events use `card-service` |
| **Empty state** | Handled by build (shows "No results" message inside grid) |

## Card Partials Used

| Page | Card Partial | Card Class |
|------|-------------|------------|
| `businesses.html` | `partials/card-service.html` | `.card` |
| `groups.html` | `partials/card-expert.html` | `.card-expert` |
| `events.html` | `partials/card-service.html` | `.card` |

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:
- Sidebar: background, border, spacing, filter option styling, checkbox/radio styling
- Page header: heading size/color, description styling
- Results header: count styling, select styling
- Card grid: gap, column counts at breakpoints (via `--space-*` and media queries)
- Cards: all styling via shared `.card` / `.card-expert` component tokens
- Empty state: message styling

## Responsive Behavior (Fixed)

- `< 900px`: Sidebar stacks above results (or becomes collapsible drawer)
- `≥ 900px`: Sidebar fixed width (~280px), results flex-1
- Card grid columns: 1 (mobile) → 2 (tablet) → 3 (desktop) → 4 (wide) — controlled by shared `.card-grid` CSS