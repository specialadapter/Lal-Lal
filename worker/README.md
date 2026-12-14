# Lal Lal analytics

A self-hosted, cookie-free pageview counter — the free, own-it-forever answer to Plausible.

It runs entirely on Cloudflare's Workers free plan with D1 as storage. No third-party script,
no cookies, no IP storage, no dashboard vendor. Roughly 250 lines of worker code and one
`<script>` tag on the site.

| | |
|---|---|
| **Cost** | $0. Workers free: 100k requests/day. D1 free: 5 GB, 5M row reads/day. A community directory uses a rounding error of that. |
| **Footprint on the page** | ~700 bytes of JS, one request per pageview, no cookies, nothing in `localStorage` |
| **Data you get** | Pageviews, visitors, views/visitor, per-day trend, top pages, referrers, countries, devices, CSV export |
| **Consent banner** | Not needed — no cookies, no persistent identifiers, nothing shared with a third party |

## How it works

```
visitor ──> site (GitHub Pages) ──> POST stats.lallal.com/e ──> D1
                                          ▲
                    stats.lallal.com/stats ─┘ (token-protected dashboard)
```

1. `/s.js` is a tiny classic script added to every page **at build time** by `src/build.js`
   (see `ANALYTICS_HOST` below). It skips offline loads, `file:` URLs, `Do Not Track`, and
   duplicate fires.
2. It beacons one JSON body to `POST /e` (via `sendBeacon`, so it never blocks the page).
3. The worker drops bots, normalises the path, reduces the referrer to a hostname, buckets
   the screen width into mobile/tablet/desktop, takes the country from Cloudflare's edge,
   and stores one row.
4. Visitors are counted with `sha256(VISITOR_SALT | day | ip | user-agent)` truncated to
   20 hex chars. The IP and user agent are **never written to the database**, and because the
   salt rotates daily, tomorrow's hash cannot be linked to today's.
5. A cron trigger prunes rows older than `RETENTION_DAYS` (default 3 years).

## Setup

### 1. Create the database

```bash
cd worker
npm install
npx wrangler login
npx wrangler d1 create lallal-analytics
```

Copy the `database_id` it prints into `wrangler.jsonc` (replacing `PASTE_YOUR_DATABASE_ID_HERE`),
then create the table:

```bash
npm run db:init
```

### 2. Set the secrets

```bash
openssl rand -base64 32   # your admin token
openssl rand -base64 32   # your visitor salt

npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put VISITOR_SALT
```

### 3. Deploy and attach a hostname

```bash
npm run deploy
```

Then add the custom domain in the Cloudflare dashboard
(*Workers & Pages → lallal-analytics → Settings → Domains & Routes → Add custom domain*)
as `stats.lallal.com`. Keep the script on that subdomain rather than a path under
`lallal.com` — GitHub Pages owns the apex and can't serve the worker there.

### 4. Point the site build at it

Locally: `ANALYTICS_HOST=https://stats.lallal.com npm run build`.

In CI, add a repository variable `ANALYTICS_HOST = https://stats.lallal.com`
(*Settings → Secrets and variables → Actions → Variables*); `deploy.yml` already passes it
through. Leave it unset and the build simply emits no analytics tag — useful for previews
and for `npm run dev`.

### 5. Sign in

Visit `https://stats.lallal.com/login`, paste the admin token, and you get a cookie for
30 days. Change `ADMIN_TOKEN` at any time to invalidate every session.

## Local development

```bash
cp .dev.vars.example .dev.vars
npm run db:init:local
npm run dev          # http://localhost:8787
```

Point the site at it with `ANALYTICS_HOST=http://localhost:8787 npm run dev` in the repo root.

## Configuration (`wrangler.jsonc` → `vars`)

| Var | Default | Purpose |
|---|---|---|
| `SITE_NAME` | `lallal` | Value the beacon must send in `s`; lets one worker serve several sites |
| `TIMEZONE` | `Australia/Melbourne` | Days are bucketed in local time, not UTC |
| `RETENTION_DAYS` | `1095` | Raw rows older than this are deleted nightly |
| `STRIP_PREFIX` | `''` | Set to `/Lal-Lal` if you ever serve from the GitHub Pages project URL |
| `SELF_HOSTS` | `lallal.com,…` | Referrers matching these are treated as internal traffic |

## Verification and ad blockers

Unlike a hosted service, this endpoint is on *your* hostname, so uBlock-style filters have no
reason to block it — you won't lose the ~30% of pageviews that GoatCounter and Plausible lose.
Add a `_headers`-style redirect or CNAME and you can also proxy it as
`lallal.com/stats/js` later if you want the request to look fully first-party.

The trade-off is that you're responsible for the uptime and the upgrades. At this size that's
one `wrangler deploy` a year.

## What this deliberately doesn't do

- No cookies, no `localStorage`, no fingerprinting, no session replay.
- No cross-site identity, so no "returning visitors" metric — that would need a persistent ID.
- No revenue/goal funnels. Add them as custom events later if a real question appears.

## Files

| Path | Purpose |
|---|---|
| `src/index.js` | Router, ingest, aggregation queries, auth, pruning |
| `src/dashboard.js` | Dashboard and login HTML (no build step) |
| `schema.sql` | D1 table and indexes |
| `wrangler.jsonc` | Bindings, vars, cron trigger |
