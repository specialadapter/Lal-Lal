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

    {{#if summary}}
    <div class="info-summary" role="complementary" aria-labelledby="summary-heading">
      <h2 id="summary-heading" class="visually-hidden">Summary</h2>
      <p>{{summary}}</p>
    </div>
    {{/if}}

    <div class="detail-description">{{description}}</div>

    {{#if images}}
    <div class="info-gallery" aria-label="Images">
      {{#each images}}
      <figure class="info-figure">
        <img src="{{url}}" alt="{{caption}}" loading="lazy" class="info-image">
        <figcaption class="info-caption">
          {{caption}}
          {{#if credit}}
          <span class="info-credit">— {{#if creditUrl}}<a href="{{creditUrl}}" target="_blank" rel="noopener">{{credit}}</a>{{else}}{{credit}}{{/if}}</span>
          {{/if}}
        </figcaption>
      </figure>
      {{/each}}
    </div>
    {{/if}}

    {{#if sections}}
    <div class="info-sections">
      {{#each sections}}
      <section class="info-section" aria-labelledby="section-{{@index}}">
        <h2 id="section-{{@index}}">{{heading}}</h2>
        <div class="info-content">{{content}}</div>
        {{#if sources}}
        <div class="info-sources" aria-label="Sources for this section">
          {{#each sources}}
          <cite class="info-source" data-source-title="{{title}}" data-source-url="{{url}}" data-source-accessed="{{accessed}}">
            <a href="{{url}}" target="_blank" rel="noopener" class="footnote-ref" aria-describedby="footnote-tooltip-{{@index}}">[{{@index}}]</a>
            <span id="footnote-tooltip-{{@index}}" class="footnote-tooltip" role="tooltip">
              <span class="footnote-tooltip-title">{{title}}</span>
              {{#if accessed}}<span class="footnote-tooltip-accessed">Accessed {{accessed}}</span>{{/if}}
            </span>
          </cite>
          {{/each}}
        </div>
        {{/if}}
      </section>
      {{/each}}
    </div>
    {{/if}}

    {{#if location}}
    <dl class="detail-fields">
      <dt>Location</dt>
      <dd>{{location}}</dd>
    </dl>
    {{/if}}

    {{#if tags}}
    <div class="detail-tags">
      {{tags}}
    </div>
    {{/if}}
  </div>

  <aside class="detail-sidebar">
    {{#if lastVerified}}<p class="detail-verified">{{lastVerified}}</p>{{/if}}
  </aside>
</div>

{{#if references}}
<footer class="info-references" aria-labelledby="references-heading">
  <h2 id="references-heading">References &amp; Acknowledgments</h2>
  <p class="references-acknowledgment">
    We deeply appreciate the contributions of the individuals and organisations whose publicly available work has made this page possible. If you are a rights holder and would like content removed or corrected, please use the <strong>Add Listing</strong> button in the top-right corner to submit a request. We apologise in advance for any errors or omissions that may have been introduced during the AI-assisted compilation of this information.
  </p>
  <ol class="references-list">
    {{#each references}}
    <li class="reference-item">
      <cite>
        <a href="{{url}}" target="_blank" rel="noopener">{{title}}</a>
        {{#if accessed}}<span class="reference-accessed"> (accessed {{accessed}})</span>{{/if}}
        {{#if note}}<span class="reference-note">{{note}}</span>{{/if}}
      </cite>
    </li>
    {{/each}}
  </ol>
</footer>
{{/if}}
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

## Info Page Specific Rules

| Rule | Detail |
|------|--------|
| **Summary box** | `.info-summary` appears after hero image, before description; visually distinct with `role="complementary"` |
| **Image gallery** | `.info-gallery` contains `<figure class="info-figure">` with `<img class="info-image">` + `<figcaption class="info-caption">` (caption + optional credit link) |
| **Sections** | Each section is `<section class="info-section">` with `<h2>` heading, `.info-content`, optional `.info-sources` with footnote refs |
| **Footnote references** | Inline `<cite class="info-source">` with `<a class="footnote-ref">[n]</a>` + CSS tooltip (`role="tooltip"`) showing title + access date |
| **References footer** | `<footer class="info-references">` with `<h2>`, acknowledgment paragraph (includes CTA to Add Listing + AI disclaimer), `<ol class="references-list">` of `<li class="reference-item"><cite>...</cite></li>` |
| **Heading hierarchy** | Page h1 → section h2s → references h2 (no h3+ in current structure) |
| **Source attribution** | Every section source and reference must have publicly accessible URL and access date (YYYY-MM-DD) |

## Type-Specific Field Order

| Type | Main Column Fields (in order) | Sidebar Fields (in order) |
|------|------------------------------|---------------------------|
| Business | image → description → address → phone → email → website → hours → tags | rating → price → contact → verified |
| Group | image → description → meeting time → meeting location → contact person → phone → email → website → tags | rating → verified |
| Event | image → description → date → time → location → cost → booking → recurring → tags | rating → cost → verified |
| Info | image → summary → description → images (gallery) → sections (heading → content → sources) → location → tags → references (footer) | verified |

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:
- Breadcrumb: link styling, separator, current page styling
- Detail header: badge styling, h1 size/color
- Detail grid: gap, sidebar width (340px), breakpoint (900px)
- Main column: image styling (aspect-ratio, border-radius), description typography, `dl.detail-fields` styling (dt/dd spacing, colors), tags styling
- Sidebar: block spacing, divider styling, rating/price/contact typography, verified timestamp styling
- Back link: button/link styling

### Info Page Specific Visual Tokens
- `.info-summary`: background, border, padding, border-radius, typography
- `.info-gallery`: grid layout, gap, responsive columns
- `.info-figure`: margins, figure styling
- `.info-image`: aspect-ratio, border-radius, object-fit
- `.info-caption`: font-size, color, alignment
- `.info-credit`: link styling, hover effects
- `.info-section`: margins, padding
- `.info-content`: typography, line-height
- `.info-sources`: spacing, display
- `.info-source`: inline display
- `.footnote-ref`: superscript styling, link color, cursor
- `.footnote-tooltip`: absolute positioning, background, padding, border-radius, shadow, opacity transition
- `.info-references`: margins, padding, border-top
- `.references-acknowledgment`: font-size, color, line-height
- `.references-list`: list styling, spacing
- `.reference-item`: margins, padding
- `.reference-accessed`: color, font-size
- `.reference-note`: font-style, color
- All spacing via `--space-*`, colors via `--color-*`, typography via `--font-*`