# Lal Lal Directory Rebuild Skill

## Purpose
Regenerates the entire static site from `data.json` using the `scripts/rebuild.js` script. This is the core maintenance operation — run it after any content change.

## When to Use
- After editing `data.json` (adding/updating businesses, groups, events, attractions)
- After modifying templates in `scripts/rebuild.js`
- Before deploying to verify output

## Usage
```bash
node scripts/rebuild.js
```

## What It Generates
- `index.html` — Homepage with hero, business directory, history, attractions, community, events, demographics
- `search.html` — Client-side search with filters
- `submit.html` — Listing submission form
- `business/*.html` — Detail pages for each business (LocalBusiness/LodgingBusiness/School/TouristAttraction schema)
- `community/*.html` — Detail pages for each community group (Organization schema)
- `sitemap.xml` — Complete sitemap with all URLs
- `robots.txt` — Crawler directives

## Data Contract (`data.json`)
All dynamic content lives in `data.json`:
```json
{
  "meta": { "lastUpdated": "2025-01-15", "version": "1.0.0" },
  "businesses": [...],
  "communityGroups": [...],
  "attractions": [...],
  "events": [...],
  "demographics": {...},
  "historyTimeline": [...]
}
```

## Template System
Templates are embedded in `scripts/rebuild.js` as JavaScript template literals:
- `baseHead()` — `<head>` with SEO, OG, JSON-LD, CSS
- `baseHeader()` — Sticky header with navigation
- `baseFooter()` — Footer with copyright
- `generateIndex()` — Homepage sections
- `generateBusinessPages()` — Business detail pages (schema by `schemaType`)
- `generateCommunityPages()` — Community group pages
- `generateSearchPage()` / `generateSubmitPage()` — Utility pages
- `generateSitemap()` / `generateRobots()` — SEO files

## Schema Types Supported
| `schemaType` | Use For |
|--------------|---------|
| `LocalBusiness` | General services, trades |
| `LodgingBusiness` | Hotels, accommodation |
| `School` | Educational institutions |
| `TouristAttraction` | Falls, reserves, heritage sites |
| `Organization` | Community groups (default) |
| `GovernmentOrganization` | Council |
| `AutoRepair` | Mechanics |

## Extending
To add a new page type (e.g., accommodation):
1. Add array to `data.json` (e.g., `"accommodation": [...]`)
2. Add template function in `rebuild.js`
3. Add category to `index.html` filter buttons
4. Run `node scripts/rebuild.js`

## Output
```
📖 Loaded data.json (v1.0.0, updated 2025-01-15)
🔨 Rebuilding Lal Lal Directory...

✅ Generated index.html
✅ Generated search.html
✅ Generated submit.html
✅ Generated business/lal-lal-falls-hotel.html
...
✅ Generated community/lal-lal-catchment-landcare.html
...
✅ Generated sitemap.xml (26 URLs)
✅ Generated robots.txt

✨ Rebuild complete!
📊 Summary: 10 businesses, 7 community groups, 6 attractions, 5 events
```