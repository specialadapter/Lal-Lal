// Lal Lal analytics — first-party, cookie-free pageview counter.
// Cloudflare Worker + D1. No cookies, no IP storage, no cross-site IDs.
//
// Routes:
//   GET  /s.js            tracking script (served to the site)
//   POST /e               pageview ingest
//   GET  /stats           dashboard (token protected)
//   GET  /api/stats       JSON for the dashboard (token protected)
//   GET  /api/export.csv  raw CSV export (token protected)
//   GET  /login?token=…   trades the admin token for a cookie
//   GET  /logout          clears the cookie

import { renderDashboard, renderLogin } from './dashboard.js';

// ─── Config ────────────────────────────────────────────────────────────────

const DEFAULTS = {
  SITE_NAME: 'lallal',
  TIMEZONE: 'Australia/Melbourne',
  RETENTION_DAYS: '1095', // 3 years
  STRIP_PREFIX: '', // e.g. '/Lal-Lal' when served as a GitHub Pages project site
  SELF_HOSTS: 'lallal.com,www.lallal.com,specialadapter.github.io',
};

const MAX_PATH = 512;
const MAX_REFERRER = 255;
const MAX_BODY = 4096;
const COOKIE_NAME = 'll_admin';

// Anything that announces itself as non-human is dropped. Deliberately
// conservative: false positives lose a pageview, false negatives pollute data.
const BOT_RE =
  /(bot|crawler|crawl|spider|slurp|archiver|headless|phantom|preview|monitor|uptime|curl|wget|python|go-http|java\/|okhttp|libwww|httpclient|facebookexternalhit|embedly|pinterest|ahrefs|semrush|mj12|dotbot|petal|bytespider|gptbot|claude|ccbot|perplexity|chatgpt)/i;

// ─── Helpers ───────────────────────────────────────────────────────────────

const cfg = (env, key) => env[key] ?? DEFAULTS[key] ?? '';

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      ...extra,
    },
  });
}

const noContent = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Site-local calendar day as YYYY-MM-DD (a Lal Lal day, not a UTC day). */
function localDay(date, timezone) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function clampString(value, max) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

/** Collapse a URL to a bare hostname, dropping self-referrals. */
function referrerHost(raw, selfHosts) {
  if (!raw) return '';
  let host = '';
  try {
    host = new URL(raw).hostname.toLowerCase();
  } catch {
    return '';
  }
  host = host.replace(/^www\./, '');
  if (!host) return '';
  if (selfHosts.includes(host)) return '';
  return clampString(host, MAX_REFERRER);
}

function normalisePath(raw, stripPrefix) {
  let path = clampString(raw, MAX_PATH).split('?')[0].split('#')[0];
  if (!path.startsWith('/')) path = '/' + path;
  if (stripPrefix && path.startsWith(stripPrefix)) {
    path = path.slice(stripPrefix.length) || '/';
    if (!path.startsWith('/')) path = '/' + path;
  }
  // Vanity URLs land on /slug/ and /slug/index.html — count them as one page.
  path = path.replace(/\/index\.html$/, '/');
  if (path.length > 1) path = path.replace(/\/+$/, '/');
  return path;
}

function deviceFromWidth(width) {
  const w = Number(width);
  if (!Number.isFinite(w) || w <= 0) return 'unknown';
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

/** Rotating, non-reversible visitor key. Salt changes daily, IP is never stored. */
async function visitorKey(env, day, ip, ua) {
  return (await sha256Hex(`${cfg(env, 'VISITOR_SALT')}|${day}|${ip}|${ua}`)).slice(0, 20);
}

// ─── Auth ──────────────────────────────────────────────────────────────────

async function isAdmin(request, env) {
  if (!env.ADMIN_TOKEN) return false;
  const expected = await sha256Hex(env.ADMIN_TOKEN);

  const cookie = request.headers.get('cookie') || '';
  const match = new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`).exec(cookie);
  if (match && match[1] === expected) return true;

  const url = new URL(request.url);
  const queryToken = url.searchParams.get('token');
  if (queryToken && (await sha256Hex(queryToken)) === expected) return true;

  const auth = (request.headers.get('authorization') || '').trim();
  if (/^bearer\s+/i.test(auth)) {
    const token = auth.replace(/^bearer\s+/i, '').trim();
    if ((await sha256Hex(token)) === expected) return true;
  }

  return false;
}

// ─── Ingest ────────────────────────────────────────────────────────────────

async function track(request, env) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT_RE.test(ua)) return noContent();

  const body = await request.text();
  if (!body || body.length > MAX_BODY) return noContent();

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return noContent();
  }
  if (!payload || typeof payload !== 'object') return noContent();

  // One worker, several sites if you ever want that.
  const site = clampString(payload.s, 64);
  if (site && site !== cfg(env, 'SITE_NAME')) return noContent();

  const now = new Date();
  const day = localDay(now, cfg(env, 'TIMEZONE'));
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const selfHosts = String(cfg(env, 'SELF_HOSTS'))
    .split(',')
    .map((h) => h.trim().toLowerCase().replace(/^www\./, ''))
    .filter(Boolean);

  const row = {
    ts: Math.floor(now.getTime() / 1000),
    day,
    path: normalisePath(payload.p, cfg(env, 'STRIP_PREFIX')),
    referrer: referrerHost(payload.r, selfHosts),
    country: clampString(request.cf?.country || '', 2),
    device: deviceFromWidth(payload.w),
    visitor: await visitorKey(env, day, ip, ua),
  };
  if (!row.path) return noContent();

  try {
    await env.DB.prepare(
      `INSERT INTO hits (ts, day, path, referrer, country, device, visitor)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(row.ts, row.day, row.path, row.referrer, row.country, row.device, row.visitor)
      .run();
  } catch {
    // Never let analytics break someone's page load.
    return noContent();
  }

  return noContent();
}

// ─── Stats ─────────────────────────────────────────────────────────────────

const RANGES = [1, 7, 30, 90, 365];

function parseDays(raw) {
  const days = Number.parseInt(raw ?? '30', 10);
  return RANGES.includes(days) ? days : 30;
}

function rangeStart(days, timezone) {
  return localDay(new Date(Date.now() - (days - 1) * 86400000), timezone);
}

async function getStats(env, days) {
  const timezone = cfg(env, 'TIMEZONE');
  const from = rangeStart(days, timezone);

  const [totals, series, paths, referrers, countries, devices] = await env.DB.batch([
    env.DB.prepare(
      'SELECT COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM hits WHERE day >= ?'
    ).bind(from),
    env.DB.prepare(
      `SELECT day, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors
       FROM hits WHERE day >= ? GROUP BY day ORDER BY day`
    ).bind(from),
    env.DB.prepare(
      `SELECT path, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors
       FROM hits WHERE day >= ? GROUP BY path ORDER BY views DESC LIMIT 25`
    ).bind(from),
    env.DB.prepare(
      `SELECT referrer, COUNT(*) AS views FROM hits
       WHERE day >= ? AND referrer != '' GROUP BY referrer ORDER BY views DESC LIMIT 15`
    ).bind(from),
    env.DB.prepare(
      `SELECT country, COUNT(*) AS views FROM hits
       WHERE day >= ? AND country != '' GROUP BY country ORDER BY views DESC LIMIT 15`
    ).bind(from),
    env.DB.prepare(
      'SELECT device, COUNT(*) AS views FROM hits WHERE day >= ? GROUP BY device ORDER BY views DESC'
    ).bind(from),
  ]);

  return {
    days,
    from,
    to: localDay(new Date(), timezone),
    totals: totals.results?.[0] ?? { views: 0, visitors: 0 },
    series: series.results ?? [],
    topPaths: paths.results ?? [],
    referrers: referrers.results ?? [],
    countries: countries.results ?? [],
    devices: devices.results ?? [],
  };
}

function csvEscape(value) {
  const str = String(value ?? '');
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

async function exportCsv(env, days) {
  const from = rangeStart(days, cfg(env, 'TIMEZONE'));
  const { results } = await env.DB.prepare(
    `SELECT day, path, referrer, country, device, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors
     FROM hits WHERE day >= ?
     GROUP BY day, path, referrer, country, device
     ORDER BY day DESC, views DESC`
  )
    .bind(from)
    .all();

  const header = ['day', 'path', 'referrer', 'country', 'device', 'views', 'visitors'];
  const lines = [
    header.join(','),
    ...(results ?? []).map((row) => header.map((key) => csvEscape(row[key])).join(',')),
  ];

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="lallal-analytics-${days}d.csv"`,
      'cache-control': 'no-store',
    },
  });
}

// ─── Housekeeping ──────────────────────────────────────────────────────────

async function prune(env) {
  const days = Number.parseInt(cfg(env, 'RETENTION_DAYS'), 10) || 1095;
  const cutoff = new Date(Date.now() - days * 86400000);
  const cutoffDay = localDay(cutoff, cfg(env, 'TIMEZONE'));
  await env.DB.prepare('DELETE FROM hits WHERE day < ?').bind(cutoffDay).run();
}

// ─── Script ────────────────────────────────────────────────────────────────

const SCRIPT = `(function () {
  var el = document.currentScript;
  if (!el) return;

  // Opt out cleanly: no network, no local files, no DNT, no duplicate fires.
  if (navigator.onLine === false) return;
  if (location.protocol === 'file:' || location.protocol === 'blob:') return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  if (window.__llTracked) return;

  var endpoint;
  try { endpoint = new URL(el.src).origin + '/e'; } catch (e) { return; }

  window.__llTracked = true;

  var payload = JSON.stringify({
    s: el.getAttribute('data-site') || '',
    p: location.pathname,
    r: document.referrer || '',
    w: window.innerWidth || 0
  });

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, payload);
    } else {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('Content-Type', 'text/plain;charset=UTF-8');
      xhr.send(payload);
    }
  } catch (e) { /* analytics must never break the page */ }
})();
`;

// ─── Router ────────────────────────────────────────────────────────────────

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, POST, OPTIONS',
          'access-control-allow-headers': 'content-type, authorization',
          'access-control-max-age': '86400',
        },
      });
    }

    if (pathname === '/s.js') {
      return new Response(SCRIPT, {
        headers: {
          'content-type': 'text/javascript; charset=utf-8',
          'cache-control': 'public, max-age=3600',
          'access-control-allow-origin': '*',
        },
      });
    }

    if (pathname === '/e') {
      if (request.method !== 'POST') return noContent();
      return track(request, env);
    }

    if (pathname === '/login') {
      if (url.searchParams.get('token') && (await isAdmin(request, env))) {
        const value = await sha256Hex(env.ADMIN_TOKEN);
        return new Response(null, {
          status: 302,
          headers: {
            location: '/stats',
            'set-cookie': `${COOKIE_NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000`,
            'cache-control': 'no-store',
          },
        });
      }
      return new Response(renderLogin(), {
        status: 401,
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
      });
    }

    if (pathname === '/logout') {
      return new Response(null, {
        status: 302,
        headers: {
          location: '/login',
          'set-cookie': `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
          'cache-control': 'no-store',
        },
      });
    }

    if (pathname === '/' || pathname === '/stats') {
      if (!(await isAdmin(request, env))) {
        return new Response(renderLogin(), {
          status: 401,
          headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
        });
      }
      return new Response(renderDashboard({ siteName: cfg(env, 'SITE_NAME') }), {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          'referrer-policy': 'no-referrer',
        },
      });
    }

    if (pathname === '/api/stats') {
      if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
      return json(await getStats(env, parseDays(url.searchParams.get('days'))));
    }

    if (pathname === '/api/export.csv') {
      if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
      return exportCsv(env, Number.parseInt(url.searchParams.get('days') ?? '365', 10) || 365);
    }

    return json({ error: 'not found' }, 404);
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(prune(env));
  },
};
