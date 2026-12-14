-- Lal Lal analytics schema (Cloudflare D1 / SQLite)
-- Apply with: npm run db:init   (see worker/README.md)

CREATE TABLE IF NOT EXISTS hits (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  ts       INTEGER NOT NULL,              -- unix seconds
  day      TEXT    NOT NULL,              -- YYYY-MM-DD in site-local time
  path     TEXT    NOT NULL,              -- normalised path, no query string
  referrer TEXT    NOT NULL DEFAULT '',   -- hostname only, self-referrals dropped
  country  TEXT    NOT NULL DEFAULT '',   -- 2-letter code from Cloudflare
  device   TEXT    NOT NULL DEFAULT '',   -- mobile | tablet | desktop | unknown
  visitor  TEXT    NOT NULL               -- daily-rotating hash, not an identifier
);

CREATE INDEX IF NOT EXISTS idx_hits_day     ON hits (day);
CREATE INDEX IF NOT EXISTS idx_hits_day_path ON hits (day, path);
CREATE INDEX IF NOT EXISTS idx_hits_visitor ON hits (day, visitor);
