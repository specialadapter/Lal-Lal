## Summary
Hero section not achieving true full-page height on load; needs animated gradient background per Microsoft AI inspiration.

## Environment
- **Project**: Lal Lal Community Directory
- **Branch**: `hero-redesign-fullscreen` (PR #14)
- **File**: `src/styles.css` (hero section, lines 293–347)

## Reproduction Steps
1. Load homepage (`public/index.html`)
2. Observe hero section height on initial paint
3. Hero content not vertically centered in viewport; scroll often required immediately

## Expected Behavior
- Hero fills exactly 100vh (minus fixed header) on load
- Content perfectly vertically centered
- Beautiful animated gradient background (subtle, brand-aligned)

## Actual Behavior
- `min-height: 100vh` + `padding: calc(var(--header-height) + var(--space-6)) 0 var(--space-8)` causes height > 100vh
- Vertical centering via `align-items: center` on flex container doesn't account for header offset correctly
- Plain white background — no gradient, no animation

## Root Cause
```css
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: calc(var(--header-height) + var(--space-6)) 0 var(--space-8); /* Adds to min-height */
}
```
`min-height: 100vh` sets minimum content-box height. Padding adds to it (even with `box-sizing: border-box` on `*`, the flex container's `align-items: center` centers within the *padded* box, not the viewport).

## Proposed Fix

### 1. Height Calculation — Use `calc(100vh - var(--header-height))`
```css
.hero {
  min-height: calc(100vh - var(--header-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8) var(--space-5); /* Side padding only */
  /* Remove top/bottom padding that offsets centering */
}
```

### 2. Animated Gradient Background — Microsoft AI Inspired
Add a pseudo-element with animated gradient:
```css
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
  opacity: 0.6;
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
      var(--color-accent-500) 40%,
      var(--color-brand-700) 60%,
      var(--color-brand-900) 80%,
      var(--color-brand-900) 100%
    );
    opacity: 0.4;
  }
}
```

**Gradient Design Rationale**:
- Uses existing brand tokens (`--color-brand-100`, `--color-brand-300`, `--color-accent-100`) — no new colors
- 135° diagonal flow (subtle, not radial)
- Slow 20s cycle — ambient, not distracting
- Low opacity (0.6 light / 0.4 dark) — content remains legible
- Respects `prefers-reduced-motion`

### 3. Dark Mode Token Addition
Add `--color-accent-100` to `:root` (light amber tint):
```css
--color-accent-100: #FEF3C7;  /* Light amber for gradient */
```
Dark mode override:
```css
--color-accent-100: #3B2A0B;  /* Dark amber for gradient */
```

## Verification Checklist
- [ ] Hero exactly fills viewport (minus header) on load
- [ ] Content vertically centered at all viewport heights
- [ ] Gradient animates smoothly (20s cycle)
- [ ] Text contrast maintained (WCAG AA) over gradient
- [ ] Dark mode gradient works, opacity adjusted
- [ ] `prefers-reduced-motion` disables animation
- [ ] No layout shift on load
- [ ] Build passes (`npm run build:validate && npm run build`)

## Impact
**High** — Hero is the first impression; broken height + missing gradient undermines the redesign intent.

## Files to Modify
| File | Change |
|------|--------|
| `src/styles.css` | Fix hero height, add `::before` gradient + keyframes, add `--color-accent-100` token |
| `design.md` | Document hero gradient animation in component reference |

## Related
- PR #14: `hero-redesign-fullscreen` (this fix should be added to that branch)
- Issue: `2026-12-13-hero-redesign-fullscreen-minimal.md`