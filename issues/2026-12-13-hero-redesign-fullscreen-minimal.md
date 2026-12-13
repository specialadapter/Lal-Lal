## Summary
Redesign homepage hero section to full-screen minimal layout inspired by Microsoft AI — elegant split title, refined subtitle, single "Find local businesses" CTA.

## Background
The previous hero was "search-forward" with a badge, search form (text input + category dropdown + submit), and 8 category quick-link cards. While functional, it felt utilitarian and crowded the first impression.

**Design goal**: Create a calm, confident entry point that communicates "Lal Lal Uncovered" with visual elegance — inviting scroll rather than immediate interaction.

## Changes

### Structure Contract (`docs/structure-homepage.md`)
- Hero content order: **h1 (split across two `.hero-title-line` spans) → `.hero-subtitle` paragraph → `.hero-cta` with single primary button**
- Hero layout: **full-screen height (min-height: 100vh), vertically centered, fixed header remains visible**
- Removed: hero badge, search form, category dropdown, 8 category quick-links
- All other 8 sections unchanged (Stats → Category Grid → Featured Businesses → Featured Groups → Featured Events → How It Works → Testimonials → CTA)

### Styles (`src/styles.css`)
- Replaced entire hero rule block (lines 293–419) with minimal implementation:
  - `min-height: 100vh; display: flex; align-items: center;`
  - Title lines: `clamp(3rem, 7vw, 5.5rem)` / `clamp(2.5rem, 6vw, 4.5rem)`, weight 800, tight line-height, negative letter-spacing
  - Subtitle: `clamp(1.125rem, 2vw, 1.375rem)`, neutral-600, max-width 65ch
  - CTA: `.btn-primary.btn-lg` with `box-shadow: var(--shadow-md)` → `:hover` lifts to `shadow-lg`
  - Dark mode supported via existing token overrides
  - **No new design tokens introduced** — all values reference existing `:root` tokens

### Design Documentation (`design.md`)
- Added **Hero (Full-Screen, Minimal)** component reference with full CSS
- Updated Quick Reference table with hero modification row
- Added version history entry

### Template (`src/templates/index.html`)
- Hero markup updated to match new contract:
  ```html
  <h1 id="hero-title">
    <span class="hero-title-line">Lal Lal</span>
    <span class="hero-title-line">Uncovered</span>
  </h1>
  <p class="hero-subtitle">Discover local businesses, community groups, upcoming events, and the stories that make this place home.</p>
  <div class="hero-cta">
    <a href="{{basePath}}/businesses.html" class="btn btn-primary btn-lg">Find local businesses</a>
  </div>
  ```

## Rationale
- **Microsoft AI inspiration**: Their hero uses a bold split headline ("Humanist / Superintelligence"), one meaningful sentence, and a single "Explore models" CTA — no search, no category pills. This creates immediate brand clarity.
- **Content-first**: The directory's value proposition (businesses, groups, events, stories) is now in the subtitle, not scattered across 8 category links.
- **Scroll invitation**: Full-screen hero with centered content creates a natural "fold" — users scroll to discover Stats, Category Grid, and Featured sections which handle discovery.
- **Reduced cognitive load**: One primary action ("Find local businesses") vs. search + 8 categories + "Add Listing" in header.

## Verification
- ✅ `npm run build:validate` passes
- ✅ `npm run build` succeeds
- ✅ Generated HTML matches new structure contract
- ✅ All 8 subsequent sections unchanged
- ✅ Dark mode works via existing token overrides
- ✅ Respects `prefers-reduced-motion` via global rule
- ✅ No new npm dependencies, no framework changes, no server-side code

## Impact
**Medium** — Visual redesign of the most-visible page section. No structural changes to other pages, no data model changes, no runtime behavior changes.

## Files Modified
| File | Change Type |
|------|-------------|
| `docs/structure-homepage.md` | Contract update (hero section only) |
| `src/styles.css` | Hero styles replaced (tokens only) |
| `design.md` | Component reference + version history |
| `src/templates/index.html` | Hero template updated |

## PR Proposal
**Title**: `feat: redesign homepage hero — full-screen minimal (Microsoft AI inspired)`

**Branch**: `hero-redesign-fullscreen`

**Commits**:
1. `docs: update homepage structure contract for new hero`
2. `styles: replace hero CSS with full-screen minimal implementation`
3. `design: document new hero component + version history`
4. `templates: update index.html hero markup`

**Review checklist**:
- [ ] Build passes (`npm run build:validate && npm run build`)
- [ ] Hero renders at 100vh, vertically centered
- [ ] Title lines scale fluidly via `clamp()`
- [ ] Subtitle readable at all viewports
- [ ] CTA button links to `/businesses.html`
- [ ] Dark mode token swap works
- [ ] `prefers-reduced-motion` respected
- [ ] All 8 downstream sections render unchanged
- [ ] Vanity URLs work, offline loads, 200% zoom OK

---

*This issue documents the complete hero redesign. The PR is ready for review.*