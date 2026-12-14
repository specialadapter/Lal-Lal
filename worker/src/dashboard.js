// Dashboard + login pages, rendered as plain HTML strings so the worker
// ships with no build step and no client framework.

const BASE_CSS = `
  :root{
    color-scheme: light dark;
    --bg:#fbfaf7; --surface:#fff; --ink:#1c1a20; --muted:#6b6672;
    --line:#e6e2da; --accent:#7a00df; --accent-soft:#f2e6ff; --ok:#2f8f6b;
  }
  @media (prefers-color-scheme: dark){
    :root{ --bg:#141117; --surface:#1c1821; --ink:#f2eef6; --muted:#a39cad;
           --line:#2e2836; --accent:#c39cff; --accent-soft:#2a1f38; --ok:#5ed6a4; }
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);
       font:15px/1.5 ui-sans-serif,-apple-system,"Segoe UI",Figtree,sans-serif;
       -webkit-font-smoothing:antialiased}
  a{color:var(--accent)}
  .wrap{max-width:1080px;margin:0 auto;padding:28px 20px 64px}
  header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;
         margin-bottom:8px}
  h1{font-size:1.35rem;margin:0;letter-spacing:-.01em}
  h1 span{color:var(--muted);font-weight:400}
  h2{font-size:.82rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);
     margin:0 0 10px}
  .card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px}
  .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
  .stat .n{font-size:2rem;font-weight:700;letter-spacing:-.02em;line-height:1.1}
  .stat .l{color:var(--muted);font-size:.85rem}
  .two{display:grid;gap:14px;grid-template-columns:1fr 1fr;margin-top:14px}
  @media (max-width:760px){ .two{grid-template-columns:1fr} }
  .chart{display:flex;align-items:flex-end;gap:3px;height:150px;margin-top:6px}
  .chart .bar{flex:1;min-width:2px;background:var(--accent);border-radius:3px 3px 0 0;
              opacity:.85;position:relative;transition:opacity .15s}
  .chart .bar:hover{opacity:1}
  .chart .bar.empty{background:var(--line)}
  .axis{display:flex;justify-content:space-between;color:var(--muted);font-size:.72rem;
        margin-top:6px}
  table{width:100%;border-collapse:collapse;font-size:.9rem}
  th,td{text-align:left;padding:7px 0;border-bottom:1px solid var(--line)}
  th{color:var(--muted);font-weight:500;font-size:.75rem;text-transform:uppercase;
     letter-spacing:.06em}
  td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  tr:last-child td{border-bottom:0}
  .trunc{max-width:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pills{display:flex;gap:6px;flex-wrap:wrap}
  .pill{border:1px solid var(--line);background:var(--surface);color:var(--ink);
        padding:5px 11px;border-radius:999px;font-size:.82rem;text-decoration:none;cursor:pointer}
  .pill[aria-current="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
  .muted{color:var(--muted)}
  .empty-state{padding:34px 0;text-align:center;color:var(--muted)}
  .note{font-size:.8rem;color:var(--muted);margin-top:26px;line-height:1.6}
  form.login{max-width:360px;margin:12vh auto;background:var(--surface);border:1px solid var(--line);
             border-radius:16px;padding:26px}
  form.login input{width:100%;margin:8px 0 14px;padding:10px 12px;border-radius:9px;
                   border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit}
  button{font:inherit;background:var(--accent);color:#fff;border:0;border-radius:9px;
         padding:10px 16px;cursor:pointer;width:100%}
  .err{color:#c0392b;font-size:.85rem;margin:0 0 10px}
  footer{margin-top:34px;display:flex;gap:14px;flex-wrap:wrap;justify-content:space-between;
         color:var(--muted);font-size:.8rem}
`;

const CHART_JS = `
function renderSeries(series, days) {
  var byDay = {};
  series.forEach(function (r) { byDay[r.day] = r; });
  var today = new Date();
  var out = [];
  for (var i = days - 1; i >= 0; i--) {
    var d = new Date(today.getTime() - i * 86400000);
    var key = d.toISOString().slice(0, 10);
    var hit = byDay[key];
    out.push({ day: key, views: hit ? hit.views : 0, visitors: hit ? hit.visitors : 0 });
  }
  return out;
}

function chart(days) {
  var max = Math.max.apply(null, days.map(function (d) { return d.views; }).concat([1]));
  return days.map(function (d) {
    var pct = Math.round((d.views / max) * 100);
    var h = d.views === 0 ? 1 : Math.max(pct, 3);
    return '<div class="bar' + (d.views === 0 ? ' empty' : '') + '" style="height:' + h + '%" ' +
      'title="' + d.day + ': ' + d.views + ' views, ' + d.visitors + ' visitors"></div>';
  }).join('');
}

function rows(list, key, label, showVisitors) {
  if (!list.length) return '<tr><td class="muted">No data yet</td><td class="n"></td></tr>';
  return list.map(function (r) {
    var name = r[key] === '' ? '(direct)' : r[key];
    return '<tr><td class="trunc" title="' + name.replace(/"/g, '&quot;') + '">' + name + '</td>' +
      '<td class="n">' + r.views + '</td>' +
      (showVisitors ? '<td class="n">' + (r.visitors || 0) + '</td>' : '') + '</tr>';
  }).join('');
}

function draw(data) {
  var total = data.totals || { views: 0, visitors: 0 };
  var days = renderSeries(data.series || [], data.days);
  document.getElementById('views').textContent = total.views;
  document.getElementById('visitors').textContent = total.visitors;
  document.getElementById('ratio').textContent = total.visitors
    ? (total.views / total.visitors).toFixed(1) : '0';

  var hasData = data.series && data.series.length;
  document.getElementById('chart').innerHTML = hasData
    ? chart(days) : '<div class="empty-state">No pageviews in this range yet.</div>';
  document.getElementById('axis').innerHTML =
    '<span>' + days[0].day + '</span><span>' + days[days.length - 1].day + '</span>';

  document.getElementById('topPaths').innerHTML = rows(data.topPaths, 'path', 'Page', true);
  document.getElementById('referrers').innerHTML = rows(data.referrers, 'referrer', 'Referrer');
  document.getElementById('countries').innerHTML = rows(data.countries, 'country', 'Country');
  document.getElementById('devices').innerHTML = rows(data.devices, 'device', 'Device');
  if (!hasData) {
    document.getElementById('hint').textContent =
      'No hits recorded yet. Confirm the snippet is deployed and visit the site once.';
  }
}

function load(days) {
  document.querySelectorAll('.pill[data-days]').forEach(function (p) {
    p.setAttribute('aria-current', String(p.dataset.days) === String(days));
  });
  document.getElementById('export').href = '/api/export.csv?days=' + days;
  fetch('/api/stats?days=' + days, { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(draw)
    .catch(function (e) {
      document.getElementById('hint').textContent = 'Could not load stats: ' + e.message;
    });
}

document.querySelectorAll('.pill[data-days]').forEach(function (p) {
  p.addEventListener('click', function () { load(Number(p.dataset.days)); });
});
load(30);
`;

const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function renderDashboard({ siteName = 'lallal' } = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Analytics — ${escape(siteName)}</title>
<style>${BASE_CSS}</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>Analytics <span>— ${escape(siteName)}</span></h1>
    <nav class="pills" aria-label="Date range">
      <button class="pill" data-days="1">Today</button>
      <button class="pill" data-days="7">7 days</button>
      <button class="pill" data-days="30">30 days</button>
      <button class="pill" data-days="90">90 days</button>
      <button class="pill" data-days="365">1 year</button>
      <a class="pill" id="export" href="/api/export.csv?days=30">CSV</a>
      <a class="pill" href="/logout">Sign out</a>
    </nav>
  </header>

  <div class="grid">
    <div class="card stat"><div class="n" id="views">—</div><div class="l">Pageviews</div></div>
    <div class="card stat"><div class="n" id="visitors">—</div><div class="l">Visitors</div></div>
    <div class="card stat"><div class="n" id="ratio">—</div><div class="l">Views per visitor</div></div>
  </div>

  <div class="card" style="margin-top:14px">
    <h2>Pageviews per day</h2>
    <div class="chart" id="chart"></div>
    <div class="axis" id="axis"></div>
    <p class="muted" id="hint" style="font-size:.85rem;margin:10px 0 0"></p>
  </div>

  <div class="two">
    <div class="card">
      <h2>Top pages</h2>
      <table><thead><tr><th>Path</th><th class="n">Views</th><th class="n">Visitors</th></tr></thead>
      <tbody id="topPaths"></tbody></table>
    </div>
    <div class="card">
      <h2>Referrers</h2>
      <table><thead><tr><th>Source</th><th class="n">Views</th></tr></thead>
      <tbody id="referrers"></tbody></table>
    </div>
    <div class="card">
      <h2>Countries</h2>
      <table><thead><tr><th>Country</th><th class="n">Views</th></tr></thead>
      <tbody id="countries"></tbody></table>
    </div>
    <div class="card">
      <h2>Devices</h2>
      <table><thead><tr><th>Device</th><th class="n">Views</th></tr></thead>
      <tbody id="devices"></tbody></table>
    </div>
  </div>

  <p class="note">
    Cookie-free and first-party. No IP addresses or user agents are stored — visitors are counted
    with a hash that rotates every day, so nobody can be followed between days or across sites.
    Bots and self-referrals are dropped, and <code>Do Not Track</code> is honoured.
  </p>
  <footer>
    <span>Days are ${escape('Australia/Melbourne')} local time.</span>
    <span>Raw rows are pruned automatically.</span>
  </footer>
</div>
<script>${CHART_JS}</script>
</body>
</html>`;
}

export function renderLogin() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Sign in — Analytics</title>
<style>${BASE_CSS}</style>
</head>
<body>
<form class="login" method="get" action="/login">
  <h1 style="font-size:1.1rem;margin:0 0 4px">Analytics</h1>
  <p class="muted" style="font-size:.85rem;margin:0">Private dashboard. Paste your admin token.</p>
  <input type="password" name="token" autocomplete="current-password" required autofocus
         aria-label="Admin token" placeholder="Admin token">
  <button type="submit">Sign in</button>
</form>
</body>
</html>`;
}
