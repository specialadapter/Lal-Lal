# Homepage Structure Contract

> **Immutable structure for `templates/index.html` → `public/index.html`**

## Section Order (Fixed)

```html
<main id="main" class="main-content">
  <!-- 1. Hero (search-forward) -->
  <section class="hero" aria-labelledby="hero-title">
    <div class="container">
      <div class="hero-content">
        <span class="hero-badge">Community directory for Lalal, Victoria</span>
        <h1 id="hero-title">What's here. What's on.</h1>
        <p class="lead">Discover local businesses, community groups, upcoming events, and the stories that make Lalal home.</p>

        <div class="hero-search" role="search" aria-label="Search directory">
          <form class="search-form" action="{{basePath}}/search.html" method="get">
            <div class="search-input-wrapper">
              <input type="search" name="q" class="search-input" placeholder="Search businesses, groups, events..." aria-label="Search directory">
            </div>
            <select name="category" class="search-category" aria-label="Filter by category">
              <option value="">All Categories</option>
              <option value="businesses">Businesses</option>
              <option value="groups">Groups</option>
              <option value="events">Events</option>
              <option value="info">Local History</option>
            </select>
            <button type="submit" class="search-submit" aria-label="Search">…</button>
          </form>
        </div>

        <div class="hero-categories" aria-label="Popular categories">
          <!-- 8 category links, exact order: Cafés, Stay, Community, Markets, Workshops, Sport, Health, Falls -->
        </div>
      </div>
    </div>
  </section>

  <!-- 2. Stats -->
  <section class="stats" aria-labelledby="stats-heading">
    <div class="container">
      <h2 id="stats-heading" class="visually-hidden">Directory stats</h2>
      <dl class="stats-grid">
        <dt>{{businessCount}}</dt><dd>Businesses &amp; services</dd>
        <dt>{{groupCount}}</dt><dd>Community groups</dd>
        <dt>{{eventCount}}</dt><dd>Upcoming events</dd>
        <dt>{{infoCount}}</dt><dd>Local history pages</dd>
      </dl>
    </div>
  </section>

  <!-- 3. Category Grid (4 cards) -->
  <section class="directory-section" aria-labelledby="categories-heading">
    <div class="container">
      <header class="section-header">
        <h2 id="categories-heading">Explore by Category</h2>
      </header>
      <div class="category-grid" role="list">
        <!-- 4 category-card links: Businesses, Groups, Events, Discover -->
      </div>
    </div>
  </section>

  <!-- 4. Featured Businesses -->
  <section class="directory-section" aria-labelledby="businesses-heading">
    <div class="container">
      <header class="section-header">
        <h2 id="businesses-heading">Featured Businesses</h2>
        <a href="{{basePath}}/businesses.html" class="view-all">View all {{businessCount}} →</a>
      </header>
      <div class="card-grid" role="list">{{featuredBusinesses}}</div>
    </div>
  </section>

  <!-- 5. Featured Groups (expert-style cards) -->
  <section class="directory-section" aria-labelledby="groups-heading">
    <div class="container">
      <header class="section-header">
        <h2 id="groups-heading">Community Groups</h2>
        <a href="{{basePath}}/groups.html" class="view-all">View all {{groupCount}} →</a>
      </header>
      <div class="card-grid" role="list">{{featuredGroups}}</div>
    </div>
  </section>

  <!-- 6. Featured Events -->
  <section class="directory-section" aria-labelledby="events-heading">
    <div class="container">
      <header class="section-header">
        <h2 id="events-heading">Upcoming Events</h2>
        <a href="{{basePath}}/events.html" class="view-all">View all {{eventCount}} →</a>
      </header>
      <div class="card-grid" role="list">{{featuredEvents}}</div>
    </div>
  </section>

  <!-- 7. How It Works (3 step cards) -->
  <section class="how-it-works" aria-labelledby="how-heading">
    <div class="container">
      <header class="section-header">
        <h2 id="how-heading">How it works</h2>
      </header>
      <div class="how-steps">
        <article class="step-card"><div class="step-number">01</div><h3>Discover</h3><p>…</p></article>
        <article class="step-card"><div class="step-number">02</div><h3>Connect</h3><p>…</p></article>
        <article class="step-card"><div class="step-number">03</div><h3>Engage</h3><p>…</p></article>
      </div>
    </div>
  </section>

  <!-- 8. Testimonials (3 cards) -->
  <section class="testimonials" aria-labelledby="testimonials-heading">
    <div class="container">
      <header class="section-header">
        <h2 id="testimonials-heading">What locals say</h2>
      </header>
      <div class="testimonials-grid" role="list">
        <!-- 3 testimonial-card articles -->
      </div>
    </div>
  </section>

  <!-- 9. Split CTA -->
  <section class="cta-section" aria-labelledby="cta-heading">
    <div class="container">
      <h2 id="cta-heading" class="visually-hidden">Get involved</h2>
      <div class="cta-grid">
        <article class="cta-card">…I need something…<a class="btn btn-primary">Browse Directory</a></article>
        <article class="cta-card">…I run something…<a class="btn btn-secondary">Add a Listing</a></article>
      </div>
    </div>
  </section>
</main>
```

## Immutable Rules

| Rule | Detail |
|------|--------|
| **Section order** | Hero → Stats → Category Grid → Featured Businesses → Featured Groups → Featured Events → How It Works → Testimonials → CTA |
| **Container pattern** | Every section: `.container` → `.section-header` (h2 + optional `.view-all`) → content grid |
| **Hero content order** | Badge → h1 → lead paragraph → search form → category links (exactly 8) |
| **Stats** | `dl.stats-grid` with 4 `dt/dd` pairs in fixed order |
| **Category grid** | Exactly 4 `.category-card` links |
| **Card grids** | `.card-grid` responsive (1/2/3/4 col) — shared CSS pattern |
| **How It Works** | 3 `.step-card` articles with `.step-number` → `h3` → `p` |
| **Testimonials** | 3 `.testimonial-card` with stars → text → author (avatar + name + role) |
| **CTA** | 2 `.cta-card` articles side-by-side on desktop |

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:
- Hero: background, text colors, badge styling, search input/button styling, category link styling
- Stats: number size/color, label styling, grid gaps
- Category cards: background, border, hover effects, icon styling
- Featured sections: section header styling, card styling (via shared `.card`/`.card-expert` tokens)
- How It Works: step number styling, card styling
- Testimonials: card styling, star color, avatar styling
- CTA: card background, icon color, button styling
- All spacing via `--space-*` tokens
- All colors via `--color-*` tokens