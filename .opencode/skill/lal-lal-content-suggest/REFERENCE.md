# Lal Lal Content Suggestions Skill

## Purpose
Analyses search patterns, competitor coverage, and local knowledge gaps to suggest new content for `data.json` — missing business categories, unattributed events, unlisted community groups.

## When to Use
- Quarterly content audit
- After reviewing Search Console / Analytics
- When community feedback suggests gaps
- Before tourist season

## Data Sources for Analysis
| Source | What It Reveals |
|--------|-----------------|
| Search Console queries | What people search for ("cafe lal lal", "accommodation near lal lal falls") |
| Google Analytics site search | Internal search terms on `search.html` |
| Competitor directories | TrueLocal, Yellow Pages, Hotfrog, Australian Local for Lal Lal |
| Council business register | Registered businesses in 3352 |
| Community feedback | Submit form submissions, emails |
| Tourism sites | Visit Ballarat, Goldfields Guide, Visit Victoria "things to do" |

## Usage
```bash
# Run analysis (outputs suggestions)
node scripts/suggest-content.js

# With Search Console data (if available)
node scripts/suggest-content.js --search-console-data search-queries.json
```

## Suggestion Categories

### 1. Missing Business Categories
```json
{
  "type": "missing-category",
  "category": "cafe",
  "evidence": "Search Console: 45 queries/mo for 'cafe lal lal', 'coffee lal lal'",
  "competitors": ["TrueLocal: 0 cafes listed", "Yellow Pages: 0"],
  "suggestion": "Add 'Cafe' category. Potential: mobile coffee van, pop-up at falls."
}
```

### 2. Unlisted Known Businesses
```json
{
  "type": "missing-business",
  "name": "Lal Lal General Store",
  "evidence": "Council register: ABN 123456789, trading as 'Lal Lal General Store'",
  "category": "retail",
  "action": "Verify if operating, add to data.json"
}
```

### 3. Missing Events
```json
{
  "type": "missing-event",
  "name": "Lal Lal Anzac Day Service",
  "evidence": "Council events calendar: Annual service at Memorial Hall",
  "recurring": true,
  "date": "April 25",
  "action": "Add to events array in data.json"
}
```

### 4. Content Depth Gaps
```json
{
  "type": "content-gap",
  "page": "index.html",
  "section": "attractions",
  "gap": "No mention of 'Bungal Circuit' 23.2km hiking trail",
  "evidence": "Parks Victoria page lists it as key attraction",
  "action": "Add to attractions array or expand blast furnace description"
}
```

## Output Format
```json
{
  "timestamp": "2025-01-15T10:30:00Z",
  "suggestions": [
    {
      "type": "missing-category",
      "priority": "high",
      "category": "cafe",
      "searchVolume": 45,
      "competitorCoverage": 0,
      "recommendation": "Add category + reach out to mobile coffee vendors"
    },
    {
      "type": "missing-business",
      "priority": "medium",
      "name": "Lal Lal Pottery",
      "source": "Visit Ballarat 'Things to Do'",
      "action": "Verify and add"
    }
  ]
}
```

## Implementation Notes
- `scripts/suggest-content.js` to be created
- Can integrate with Search Console API (requires setup)
- For now: manual analysis + known gaps from research
- Run quarterly, review suggestions, add to `data.json`

## Known Gaps (from Research)
| Gap | Priority | Notes |
|-----|----------|-------|
| Cafe/Coffee | High | Top search query, zero results |
| Accommodation (B&B, farm stays) | High | "Stay near Lal Lal Falls" queries |
| Mechanic detail | Medium | Lal Lal Automotive has minimal info |
| Walking trail details | Medium | Bungal Circuit, Von Guerard track need pages |
| School holiday activities | Low | Seasonal, check with Landcare/hall |

## Integration
- **Quarterly**: Run skill, review suggestions, update `data.json`
- **Re-build**: `node scripts/rebuild.js`
- **Deploy**: Verify new content appears correctly