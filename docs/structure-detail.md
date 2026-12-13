# Detail Pages Structure Contract

> **Immutable structure for `templates/detail.html` + partials → `public/<slug>/index.html`, `public/groups/<slug>.html`, `public/events/<slug>.html`, `public/businesses/<slug>.html` (non-vanity)**

## Wrapper Template (`detail.html`)

```html
<main id="main" class="main-content">
  <!-- Breadcrumb -->
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <div class="container">
      <ol>
        <li><a href="{{basePath}}/">Home</a></li>
        <li><a href="{{basePath}}{{backUrl}}">{{backText}}</a></li>
        <li aria-current="page">{{pageTitle}}</li>
      </ol>
    </div>
  </nav>

  <!-- Detail article -->
  <article class="listing-detail">
    <div class="container">
      <header class="detail-header">
        <span class="category-badge">{{category}}</span>
        <h1>{{pageTitle}}</h1>
      </header>

      <div class="detail-content">
        {{detailHtml}}  <!-- Injected partial based on type -->
      </div>

      <footer class="detail-footer">
        <a href="{{basePath}}{{backUrl}}" class="back-link">
          <svg>…</svg>Back to {{backText}}
        </a>
      </footer>
    </div>
  </article>
</main>
```

## Business Detail Partial (`partials/business-detail.html`)

```html
<div class="detail-grid">
  <div class="detail-main">
    {{#if image}}<img src="{{image}}" alt="" class="detail-image">{{/if}}
    <p class="detail-description">{{description}}</p>

    {{#if address}}<dl class="detail-fields"><dt>Address</dt><dd><address>{{address}}</address></dd></dl>{{/if}}
    {{#if phone}}<dl class="detail-fields"><dt>Phone</dt><dd><a href="tel:{{phone}}">{{phone}}</a></dd></dl>{{/if}}
    {{#if email}}<dl class="detail-fields"><dt>Email</dt><dd><a href="mailto:{{email}}">{{email}}</a></dd></dl>{{/if}}
    {{#if website}}<dl class="detail-fields"><dt>Website</dt><dd><a href="{{website}}" target="_blank" rel="noopener">{{website}}</a></dd></dl>{{/if}}
    {{#if hours}}<dl class="detail-fields"><dt>Opening hours</dt><dd><table class="hours-table">{{hours}}</table></dd></dl>{{/if}}
    {{#if tags}}<div class="detail-tags">{{tags}}</div>{{/if}}
  </div>

  <aside class="detail-sidebar">
    {{#if rating}}
    <div class="sidebar-block">
      <div class="sidebar-rating">{{rating}}</div>
      <div class="sidebar-stars">{{stars}}</div>
      <div class="sidebar-review-count">{{reviewCount}} reviews</div>
    </div>
    {{/if}}
    {{#if price}}
    <div class="sidebar-block">
      <div class="sidebar-divider"></div>
      <div class="sidebar-price">{{price}}</div>
      <div class="sidebar-price-period">{{pricePeriod}}</div>
    </div>
    {{/if}}
    {{#if contact}}
    <div class="sidebar-block">
      <div class="sidebar-divider"></div>
      <div class="detail-contact">{{contact}}</div>
    </div>
    {{/if}}
    {{#if lastVerified}}<p class="detail-verified">{{lastVerified}}</p>{{/if}}
  </aside>
</div>
```

## Group Detail Partial (`partials/group-detail.html`)

```html
<div class="detail-grid">
  <div class="detail-main">
    {{#if image}}<img src="{{image}}" alt="" class="detail-image">{{/if}}
    <p class="detail-description">{{description}}</p>

    {{#if meetingTime}}<dl class="detail-fields"><dt>Meeting time</dt><dd>{{meetingTime}}</dd></dl>{{/if}}
    {{#if meetingLocation}}<dl class="detail-fields"><dt>Location</dt><dd>{{meetingLocation}}</dd></dl>{{/if}}
    {{#if contactPerson}}<dl class="detail-fields"><dt>Contact person</dt><dd>{{contactPerson}}</dd></dl>{{/if}}
    {{#if phone}}<dl class="detail-fields"><dt>Phone</dt><dd><a href="tel:{{phone}}">{{phone}}</a></dd></dl>{{/if}}
    {{#if email}}<dl class="detail-fields"><dt>Email</dt><dd><a href="mailto:{{email}}">{{email}}</a></dd></dl>{{/if}}
    {{#if website}}<dl class="detail-fields"><dt>Website</dt><dd><a href="{{website}}" target="_blank" rel="noopener">{{website}}</a></dd></dl>{{/if}}
    {{#if tags}}<div class="detail-tags">{{tags}}</div>{{/if}}
  </div>

  <aside class="detail-sidebar">
    {{#if rating}}<div class="sidebar-block">…</div>{{/if}}
    {{#if lastVerified}}<p class="detail-verified">{{lastVerified}}</p>{{/if}}
  </aside>
</div>
```

## Event Detail Partial (`partials/event-detail.html`)

```html
<div class="detail-grid">
  <div class="detail-main">
    {{#if image}}<img src="{{image}}" alt="" class="detail-image">{{/if}}
    <p class="detail-description">{{description}}</p>

    <dl class="detail-fields"><dt>Date</dt><dd>{{date}}</dd></dl>
    {{#if startTime}}<dl class="detail-fields"><dt>Time</dt><dd>{{startTime}}{{#if endTime}} – {{endTime}}{{/if}}</dd></dl>{{/if}}
    <dl class="detail-fields"><dt>Location</dt><dd>{{location}}</dd></dl>
    <dl class="detail-fields"><dt>Cost</dt><dd>{{cost}}</dd></dl>
    <dl class="detail-fields"><dt>Booking required</dt><dd>{{bookingRequired}}{{#if bookingUrl}} — <a href="{{bookingUrl}}" target="_blank" rel="noopener">Book here</a>{{/if}}</dd></dl>
    {{#if recurring}}<dl class="detail-fields"><dt>Recurs</dt><dd>{{recurring}}</dd></dl>{{/if}}
    {{#if tags}}<div class="detail-tags">{{tags}}</div>{{/if}}
  </div>

  <aside class="detail-sidebar">
    {{#if rating}}<div class="sidebar-block">…</div>{{/if}}
    {{#if cost}}<div class="sidebar-block"><div class="sidebar-divider"></div><div class="sidebar-price">{{cost}}</div><div class="sidebar-price-period">Entry fee</div></div>{{/if}}
    {{#if lastVerified}}<p class="detail-verified">{{lastVerified}}</p>{{/if}}
  </aside>
</div>
```

## Info Detail Partial (`partials/info-detail.html`)

```html
<div class="detail-grid">
  <div class="detail-main">
    {{#if image}}<img src="{{image}}" alt="" class="detail-image">{{/if}}
    <p class="detail-description">{{description}}</p>
    {{#if location}}<dl class="detail-fields"><dt>Location</dt><dd>{{location}}</dd></dl>{{/if}}
    {{#if tags}}<div class="detail-tags">{{tags}}</div>{{/if}}
  </div>

  <aside class="detail-sidebar">
    {{#if lastVerified}}<p class="detail-verified">{{lastVerified}}</p>{{/if}}
  </aside>
</div>
```

## Immutable Rules (All Detail Pages)

| Rule | Detail |
|------|--------|
| **Breadcrumb** | Home → List page → Current (3 items, last has `aria-current="page"`) |
| **Detail header** | Category badge → h1 (exact order) |
| **Layout** | `.detail-grid` (CSS grid: 1fr / 340px sidebar on `≥ 900px`, stacked mobile) |
| **Main column order** | Image (optional) → description → `dl.detail-fields` groups (dt/dd) → tags |
| **Sidebar order** | Rating block → divider → price block → divider → contact block → verified timestamp |
| **Field order per type** | Fixed per partials above — do not reorder |
| **Back link** | In footer: SVG chevron + "Back to [List page]" |

## Type-Specific Field Order

| Type | Main Column Fields (in order) | Sidebar Fields (in order) |
|------|------------------------------|---------------------------|
| Business | image → description → address → phone → email → website → hours → tags | rating → price → contact → verified |
| Group | image → description → meeting time → meeting location → contact person → phone → email → website → tags | rating → verified |
| Event | image → description → date → time → location → cost → booking → recurring → tags | rating → cost → verified |
| Info | image → description → location → tags | verified |

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:
- Breadcrumb: link styling, separator, current page styling
- Detail header: badge styling, h1 size/color
- Detail grid: gap, sidebar width (340px), breakpoint (900px)
- Main column: image styling (aspect-ratio, border-radius), description typography, `dl.detail-fields` styling (dt/dd spacing, colors), tags styling
- Sidebar: block spacing, divider styling, rating/price/contact typography, verified timestamp styling
- Back link: button/link styling
- All spacing via `--space-*`, colors via `--color-*`, typography via `--font-*`