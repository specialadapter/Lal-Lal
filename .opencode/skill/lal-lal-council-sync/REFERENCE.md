# Lal Lal Council Sync Skill

## Purpose
Automatically fetches updates from Moorabool Shire Council sources and proposes updates to `data.json` for:
- New community grants (CBF, council grants)
- STEP (Small Town Enhancement Program) updates for Lal Lal
- Council events affecting Lal Lal
- Road works, capital works, consultations
- New community group registrations

## When to Use
- Monthly (via cron/launchd)
- Before major events season
- When notified of council changes

## Target Sources
| Source | URL | Data Extracted |
|--------|-----|----------------|
| Moorabool Shire News | `https://www.moorabool.vic.gov.au/news` | Events, grants, announcements |
| Lal Lal STEP | `https://moorabool.engagementhub.com.au/lal-lal-step` | Township enhancement updates |
| Community Grants | `https://www.moorabool.vic.gov.au/community-grants` | Grant rounds, recipients |
| CBF Page | `https://www.lallalwindfarms.com.au/community/benefit-fund/` | Application dates, recipients |
| Council Meetings | `https://www.moorabool.vic.gov.au/council-meetings` | Agendas/minutes mentioning Lal Lal |

## Usage
```bash
# Run sync (outputs proposed changes to console)
node scripts/fetch-council-updates.js

# Run with output to file for review
node scripts/fetch-council-updates.js > council-sync-proposals.json
```

## Proposed Output Format
```json
{
  "timestamp": "2025-01-15T10:30:00Z",
  "sourcesChecked": ["moorabool-news", "step-page", "grants-page", "cbf-page"],
  "proposals": [
    {
      "type": "event",
      "action": "add",
      "data": {
        "id": "new-event-2025",
        "name": "Lal Lal STEP Community Workshop",
        "date": "2025-03-15",
        "time": "6:00 PM",
        "location": "Lal Lal Memorial Hall",
        "description": "Council seeking feedback on footpath priorities...",
        "source": "https://moorabool.engagementhub.com.au/lal-lal-step"
      }
    },
    {
      "type": "grant",
      "action": "update",
      "target": "lal-lal-wind-farms-cbf",
      "data": {
        "applicationPeriod": "Opens April 2025",
        "recentRecipients": [...]
      }
    }
  ]
}
```

## Review Workflow
1. Run sync → review proposals
2. Accept: manually edit `data.json` or apply via agent
3. Run `node scripts/rebuild.js`
4. Verify changes
5. Deploy

## Implementation Notes
- Uses `browse` tool for JavaScript-heavy sites (engagementhub)
- Uses native `fetch` for static pages
- Respects `robots.txt` and rate limits (1 req/sec)
- Caches results to avoid duplicate proposals
- Focuses on Lal Lal / West Ward specific content

## Future Enhancement
Create `scripts/fetch-council-updates.js` with:
- Cheerio for static HTML parsing
- Puppeteer/Playwright for JS-rendered pages (optional)
- Diff logic to only propose new/changed items
- Auto-apply for low-risk updates (e.g., CBF application dates)