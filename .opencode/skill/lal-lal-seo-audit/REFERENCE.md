# Lal Lal SEO Audit Skill

## Purpose
Comprehensive on-page SEO audit of all generated HTML pages. Checks technical SEO, structured data, content quality, local SEO, and accessibility.

## When to Use
- Daily (quick check via `daily-maintenance.sh`)
- Weekly (full audit)
- After template changes in `rebuild.js`
- Before deploying
- Quarterly deep dive

## Usage
```bash
# Run full audit
node scripts/audit-seo.js

# Output includes console summary + JSON report in logs/
```

## Checks Performed

### Technical SEO
| Check | Severity | Description |
|-------|----------|-------------|
| Title tag | Error | Missing or > 60 chars |
| Meta description | Error | Missing or > 160 chars |
| Canonical URL | Warning | Missing |
| Open Graph tags | Warning | Incomplete (title, desc, url, image) |
| JSON-LD schema | Error | Missing or invalid |
| Viewport meta | Error | Missing |
| Lang attribute | Error | Missing on `<html>` |

### Structured Data (JSON-LD)
- Validates `@context: https://schema.org`
- Validates `@type` present
- Type-specific required fields:
  - `LocalBusiness/LodgingBusiness`: address, geo, telephone
  - `School`: address, educationalLevel, schoolCode
  - `TouristAttraction`: address, geo
  - `Organization`: address, contactPoint

### Content Structure
- H1 present (exactly one)
- Heading hierarchy (no jumps: h1 → h3)
- Image alt text (non-empty)
- Skip link for accessibility

### Local SEO (Critical for Directory)
- Phone number in `tel:` format
- Physical address (streetAddress, addressLocality, postalCode)
- LocalBusiness schema present
- NAP consistency across pages

### Performance Hints
- Preconnect hints for fonts/CDN
- `font-display: swap` on Google Fonts
- Scripts use `async` or `defer`

### Accessibility
- Skip to main content link
- Lang attribute
- Viewport meta
- Alt text on images

## Output
```
[audit-seo] Starting SEO audit...
[audit-seo] Auditing 20 HTML files

==================================================
SEO AUDIT SUMMARY
==================================================
Pages: 20
✅ Passed: 340
⚠️  Warnings: 12
❌ Errors: 0

Most common issues:
  WARNING: schema-geo: 8
  WARNING: img-alt-empty: 4
  WARNING: preconnect: 20
  WARNING: font-display: 20
  WARNING: canonical: 5

Report: logs/seo-audit-1705312800000.json
```

## Report Format (JSON)
```json
{
  "timestamp": "2025-01-15T10:30:00Z",
  "summary": { "total": 20, "passed": 340, "warnings": 12, "errors": 0 },
  "pages": [
    {
      "file": "business/lal-lal-falls-hotel.html",
      "severity": "warning",
      "check": "schema-geo",
      "message": "LodgingBusiness missing geo",
      "detail": {}
    }
  ]
}
```

## Fixing Common Issues
| Issue | Fix |
|-------|-----|
| `schema-geo` missing | Add `geo` to business in `data.json` |
| `schema-address` missing | Ensure `address` object complete in `data.json` |
| `img-alt-empty` | Templates use placeholder SVGs — replace with real images + alt |
| `canonical` missing | Check `baseHead()` in `rebuild.js` |
| `preconnect` / `font-display` | Already in `baseHead()` template |

## Integration
- **Daily**: Runs via `daily-maintenance.sh` (exits 0 if no errors)
- **Pre-deploy**: Run manually, fix all errors before deploy
- **Reports**: Stored in `logs/seo-audit-*.json` for trend analysis

## Core Web Vitals (Manual)
For CWV, use PageSpeed Insights on deployed URL:
- LCP: Hero images (optimize, preload)
- CLS: Reserve space for images/ads
- INP: Minimal JS (already good — no frameworks)