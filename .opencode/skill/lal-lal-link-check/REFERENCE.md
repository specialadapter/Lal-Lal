# Lal Lal Link Checker Skill

## Purpose
Validates all internal and external links in generated HTML files. Runs standalone or as part of daily maintenance.

## When to Use
- Daily/weekly automated check (via `daily-maintenance.sh`)
- Before deploying
- After adding new external links in `data.json`
- Debugging 404s reported in Search Console

## Usage
```bash
# Check internal links only (fast)
node scripts/validate-links.js --internal

# Check external links (sample first 20)
node scripts/validate-links.js --external --sample 20

# Check all external links (full audit)
node scripts/validate-links.js --external

# Fail on any 404 (for CI)
node scripts/validate-links.js --internal --external --fail-on-404
```

## Options
| Flag | Description |
|------|-------------|
| `--internal` | Check internal links (file existence) |
| `--external` | Check external links (HTTP HEAD requests) |
| `--sample N` | Check only first N external links |
| `--fail-on-404` | Exit code 1 if any broken links found |

## What It Checks
- **Internal**: All `href` and `src` attributes pointing to local files (`.html`, assets)
- **External**: All `http://` and `https://` URLs (HEAD requests, follows redirects)
- **Excludes**: `#anchors`, `mailto:`, `tel:`, `data:`, `javascript:` URLs

## Output
```
[validate-links] Scanning HTML files...
[validate-links] Found 20 HTML files
[validate-links] Checking 45 internal links...
[validate-links] Internal: 45 OK, 0 broken
[validate-links] Checking 20 external links...
[validate-links] External: 18 OK, 2 broken
❌ EXTERNAL 404: https://example.com/old-page
  → index.html:123
❌ EXTERNAL ERROR: https://dead-site.com — fetch failed
  → business/lal-lal-falls-hotel.html:456
[validate-links] Done
```

## Common Issues & Fixes
| Issue | Fix |
|-------|-----|
| Internal 404 | File missing — run `node scripts/rebuild.js` or fix link in template |
| External 404 | Update URL in `data.json` (website, social, contact points) |
| External timeout | Site may be slow/down — verify manually, then update or remove |
| Redirect (301/302) | Treated as OK — consider updating to final URL |

## Integration
- **Daily maintenance**: `daily-maintenance.sh` runs `--internal` + `--external --sample 20`
- **Weekly full check**: Run `--external` without `--sample`
- **Pre-deploy**: Run with `--fail-on-404` to catch regressions

## Reports
Errors are logged to console. For history, check `logs/maintenance.log` (via launchd).