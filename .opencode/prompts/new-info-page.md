## New Info Page Prompt

User wants to create a new evergreen page (like Falls, Railway, Mining, Reservoir).

1. Confirm slug (must not be reserved: falls, railway, mining, reservoir, businesses, groups, events, search, api, admin)
2. Show info front-matter schema from CONTRIBUTING.md
3. Create content/info/<slug>.md with all required fields + sources
4. Ensure sources are authoritative (.gov.au, Heritage Council, Parks VIC, etc.)
5. Run `npm run build:validate`
6. Verify page renders at /<slug>/
7. Update design.md if new component patterns needed

Reference: CONTRIBUTING.md#info-schema, design.md