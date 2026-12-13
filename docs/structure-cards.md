# Card Partials Structure Contract

> **Immutable structure for reusable card components used across homepage, directory pages, and detail pages**

## Expert Card (`partials/card-expert.html`) — Groups Only

```html
<article class="card-expert" role="listitem">
  {{#if image}}
  <img src="{{image}}" alt="" class="card-expert-avatar" loading="lazy">
  {{/if}}
  {{#if noImage}}
  <div class="card-expert-avatar" style="background: linear-gradient(135deg, var(--color-brand-100) 0%, var(--color-neutral-100) 100%); display: flex; align-items: center; justify-content: center; color: var(--color-neutral-300); font-size: 1.5rem;">👥</div>
  {{/if}}
  <div class="card-expert-content">
    <h2 class="card-expert-name"><a href="{{url}}">{{name}}</a></h2>
    <div class="card-expert-meta">
      <span>{{category}}</span>
      {{#if rating}}
      <span class="card-expert-rating">
        <span class="stars">{{stars}}</span>
        <span class="count">({{reviewCount}})</span>
      </span>
      {{/if}}
    </div>
  </div>
  <div class="card-expert-actions">
    {{#if price}}<span class="card-expert-price">{{price}}</span>{{/if}}
    <a href="{{url}}" class="btn btn-secondary btn-sm">View Details</a>
  </div>
</article>
```

### Structure: 3 Vertical Zones

| Zone | Elements | Order |
|------|----------|-------|
| **Avatar** | Image (or placeholder gradient + emoji) | 1st |
| **Content** | h2 (linked name) → meta (category + optional rating) | 2nd |
| **Actions** | Optional price → "View Details" button | 3rd |

### Immutable Rules

- Wrapper: `<article class="card-expert" role="listitem">`
- Heading: `h2.card-expert-name` with `<a>` link
- Avatar: `loading="lazy"`, aspect-ratio 1:1 (enforced by CSS)
- Meta: category + optional rating (stars + count) in `.card-expert-meta`
- Actions: price (optional) + `.btn.btn-secondary.btn-sm` — always present
- No image wrapper (card-image) — avatar is standalone

---

## Service Card (`partials/card-service.html`) — Businesses, Events, Info

```html
<article class="card" role="listitem">
  {{#if image}}
  <img src="{{image}}" alt="" class="card-image" loading="lazy">
  {{/if}}
  {{#if noImage}}
  <div class="card-image" style="background: linear-gradient(135deg, var(--color-brand-100) 0%, var(--color-neutral-100) 100%);"></div>
  {{/if}}
  <div class="card-content">
    <span class="card-category">{{category}}</span>
    <h2 class="card-title"><a href="{{url}}">{{name}}</a></h2>
    <p class="card-description">{{description}}</p>
    <div class="card-meta">
      {{#if rating}}
      <div class="card-rating">
        <span class="stars">{{stars}}</span>
        <span class="count">({{reviewCount}})</span>
      </div>
      {{/if}}
      {{#if price}}<span class="card-price">{{price}}</span>{{/if}}
      <span class="card-type-badge">{{typeBadge}}</span>
    </div>
  </div>
</article>
```

### Structure: 2 Vertical Zones

| Zone | Elements | Order |
|------|----------|-------|
| **Image** | Image (or placeholder gradient) | 1st |
| **Content** | category badge → h2 (linked name) → description → meta (rating + price + type badge) | 2nd |

### Immutable Rules

- Wrapper: `<article class="card" role="listitem">`
- Image: `loading="lazy"`, aspect-ratio 16:10 (enforced by CSS `.card-image { aspect-ratio: 16/10 }`)
- Heading: `h2.card-title` with `<a>` link
- Category: `.card-category` (badge style) — first in content
- Meta: rating (optional) → price (optional) → type badge (always) in `.card-meta`
- No separate actions zone — whole card links via title

---

## Shared Immutable Rules (Both Cards)

| Rule | Detail |
|------|--------|
| **Semantic wrapper** | `<article>` with `role="listitem"` |
| **Heading level** | `h2` with link — never change to h3 or remove link |
| **Image loading** | `loading="lazy"` on all images |
| **Placeholder** | Gradient div when no image — uses `--color-brand-100` / `--color-neutral-100` |
| **Category display** | Always present (badge in service card, meta in expert card) |
| **Type badge** | Service card only: `.card-type-badge` (Business/Group/Event/Info) |
| **Responsive** | Cards flow in `.card-grid` — 1/2/3/4 columns per breakpoint |

---

## Allowed Visual Changes (Tokens Only)

Edit `src/styles.css`:

### Expert Card (`.card-expert`)
- Avatar: size, border-radius, border, placeholder gradient/emoji
- Content: name typography, meta spacing/typography, rating stars color
- Actions: price styling, button styling (via `.btn-secondary` tokens)
- Overall: background, border, shadow, hover transform (via `.card` base + expert overrides)

### Service Card (`.card`)
- Image: aspect-ratio, border-radius (top corners), object-fit
- Content: padding, category badge styling, title typography, description typography
- Meta: rating stars color, price styling, type badge styling
- Overall: background, border, shadow, hover transform (via `.card` base)

### Shared Base (`.card`)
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

All tokens: `--color-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--transition-*`, `--font-*`