#!/usr/bin/env node
// LalLal.com static site generator
// Reads Markdown from content/ → validates → renders HTML + sitemap

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import { z } from 'zod';
import { format, parse } from 'date-fns';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');
const TEMPLATES_DIR = path.join(SRC_DIR, 'templates');

const VALIDATE_ONLY = process.argv.includes('--validate-only');

// Base path for GitHub Pages project site (empty for custom domain)
const BASE_PATH = process.env.BASE_PATH || '/Lal-Lal';

// ─── Reserved Slugs (vanity URL collisions) ────────────────────────────────

const RESERVED_SLUGS = new Set([
  'businesses', 'groups', 'events', 'search', 'api', 'admin',
  'assets', 'static', 'images', 'css', 'js', 'fonts',
  'favicon.ico', 'manifest.webmanifest', 'sw.js',
  'search-index.json', 'sitemap.xml', 'robots.txt', 'CNAME',
  '404.html', 'index.html',
  // Info page vanity URLs
  'falls', 'railway', 'mining', 'reservoir'
]);

// ─── Zod Schemas ────────────────────────────────────────────────────────────

const hoursSchema = z.record(z.string()).optional();

const baseSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(10),
  type: z.string().min(1),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
  hours: hoursSchema,
  coordinates: z.tuple([z.number(), z.number()]).optional(),
  tags: z.array(z.string()).optional(),
  last_verified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const businessSchema = baseSchema.extend({
  type: z.literal('business'),
  category: z.enum([
    'cafe', 'restaurant', 'pub', 'accommodation',
    'retail', 'farm-gate', 'health', 'professional',
    'trades', 'automotive', 'other'
  ]),
});

const groupSchema = baseSchema.extend({
  type: z.literal('group'),
  category: z.enum([
    'community', 'sport', 'arts', 'environment',
    'health-support', 'education', 'seniors', 'youth',
    'emergency', 'other'
  ]),
  meeting_time: z.string().optional(),
  meeting_location: z.string().optional(),
  contact_person: z.string().optional(),
});

const eventSchema = baseSchema.extend({
  type: z.literal('event'),
  category: z.enum([
    'market', 'workshop', 'fundraiser', 'festival',
    'meetup', 'class', 'performance', 'other'
  ]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  start_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  end_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  location: z.string().min(1),
  cost: z.string().optional(),
  booking_required: z.boolean().optional(),
  booking_url: z.string().url().optional().or(z.literal('')),
  recurring: z.enum(['weekly', 'fortnightly', 'monthly', 'annually']).optional(),
});

const infoSchema = baseSchema.extend({
  type: z.literal('info'),
  category: z.enum(['natural-feature', 'heritage', 'infrastructure', 'cultural']),
  location: z.string().optional(),
});

const schemas = {
  businesses: businessSchema,
  groups: groupSchema,
  events: eventSchema,
  info: infoSchema,
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function readContentDir(type) {
  const dir = path.join(CONTENT_DIR, type);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(file => {
      const fullPath = path.join(dir, file);
      const raw = fs.readFileSync(fullPath, 'utf-8');
      const { data, content } = matter(raw);
      return { file, data, content, slug: slugify(data.name) };
    });
}

function validateAll() {
  const errors = [];
  const allItems = [];

  const typeLiterals = {
    businesses: 'business',
    groups: 'group',
    events: 'event',
    info: 'info',
  };

  for (const [type, schema] of Object.entries(schemas)) {
    const items = readContentDir(type);
    const slugs = new Set();
    const literalType = typeLiterals[type];

    for (const item of items) {
      const result = schema.safeParse({ ...item.data, type: literalType });
      if (!result.success) {
        errors.push({ file: path.join(type, item.file), errors: result.error.flatten().fieldErrors });
        continue;
      }
      if (slugs.has(item.slug)) {
        errors.push({ file: path.join(type, item.file), errors: { slug: ['Duplicate slug (name collision)'] } });
        continue;
      }
      slugs.add(item.slug);
      allItems.push({ ...item, validated: result.data, type: literalType });
    }
  }

  return { errors, allItems };
}

function renderTemplate(templateName, context) {
  const templatePath = path.join(TEMPLATES_DIR, `${templateName}.html`);
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}`);
  }
  let html = fs.readFileSync(templatePath, 'utf-8');

  // Simple {{key}} replacement
  for (const [key, value] of Object.entries(context)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    html = html.replace(regex, value ?? '');
  }

  // Conditionals {{#if key}}...{{/if}}
  html = html.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, key, content) => {
    return context[key] ? content : '';
  });

  return html;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content);
}

function getBusinessOutputPath(slug) {
  if (RESERVED_SLUGS.has(slug)) {
    return { dir: path.join(PUBLIC_DIR, 'businesses'), file: `${slug}.html`, url: `${BASE_PATH}/businesses/${slug}.html`, isVanity: false };
  }
  return { dir: path.join(PUBLIC_DIR, slug), file: 'index.html', url: `${BASE_PATH}/${slug}/`, isVanity: true };
}

// ─── Main Build ─────────────────────────────────────────────────────────────

async function build() {
  console.log('🔨 Building LalLal.com...');

  const { errors, allItems } = validateAll();

  if (errors.length > 0) {
    console.error('\n❌ Validation errors:');
    for (const err of errors) {
      console.error(`  ${err.file}:`);
      for (const [field, msgs] of Object.entries(err.errors)) {
        console.error(`    ${field}: ${msgs.join(', ')}`);
      }
    }
    process.exit(1);
  }

  console.log(`✅ Validated ${allItems.length} listings`);

  if (VALIDATE_ONLY) {
    console.log('✅ Validation only — exiting');
    return;
  }

  // Group by type
  const businesses = allItems.filter(i => i.type === 'business');
  const groups = allItems.filter(i => i.type === 'group');
  const events = allItems.filter(i => i.type === 'event');
  const infoPages = allItems.filter(i => i.type === 'info');

  // ─── Copy static assets ───────────────────────────────────────────────
  const staticSrc = path.join(SRC_DIR, 'static');
  if (fs.existsSync(staticSrc)) {
    fs.cpSync(staticSrc, PUBLIC_DIR, { recursive: true });
  }

  // ─── Generate pages ────────────────────────────────────────────────────

  // Homepage (directory with featured sections)
  const featuredBusinesses = businesses.slice(0, 6).map(item => renderTemplate('partials/card', {
    name: item.validated.name,
    category: item.validated.category,
    description: item.validated.description.slice(0, 120) + '…',
    url: getBusinessOutputPath(item.slug).url,
    type: 'businesses',
  })).join('');

  const featuredGroups = groups.slice(0, 6).map(item => renderTemplate('partials/card', {
    name: item.validated.name,
    category: item.validated.category,
    description: item.validated.description.slice(0, 120) + '…',
    url: `${BASE_PATH}/groups/${item.slug}.html`,
    type: 'groups',
  })).join('');

  const featuredEvents = events.slice(0, 6).map(item => renderTemplate('partials/card', {
    name: item.validated.name,
    category: item.validated.category,
    description: item.validated.description.slice(0, 120) + '…',
    url: `${BASE_PATH}/events/${item.slug}.html`,
    type: 'events',
  })).join('');

  const featuredInfo = infoPages.map(item => renderTemplate('partials/card', {
    name: item.validated.name,
    category: item.validated.category,
    description: item.validated.description.slice(0, 120) + '…',
    url: `${BASE_PATH}/${item.slug}/`,
    type: 'info',
  })).join('');

  writeFile(path.join(PUBLIC_DIR, 'index.html'), renderTemplate('index', {
    title: 'LalLal.com — Community Directory for Lalal, Victoria',
    featuredBusinesses,
    featuredGroups,
    featuredEvents,
    featuredInfo,
    businessCount: businesses.length,
    groupCount: groups.length,
    eventCount: events.length,
    infoCount: infoPages.length,
    basePath: BASE_PATH,
  }));

  // Directory pages
  for (const [type, items, title, plural, count] of [
    ['businesses', businesses, 'Businesses & Services', 'business', businesses.length],
    ['groups', groups, 'Community Groups', 'group', groups.length],
    ['events', events, 'Events Calendar', 'event', events.length],
  ]) {
    const cards = items.map(item => {
      let url;
      if (type === 'businesses') {
        url = getBusinessOutputPath(item.slug).url;
      } else {
        url = `${BASE_PATH}/${type}/${item.slug}.html`;
      }
      return renderTemplate('partials/card', {
        name: item.validated.name,
        category: item.validated.category,
        description: item.validated.description.slice(0, 160) + '…',
        url,
        type,
      });
    }).join('');

    writeFile(path.join(PUBLIC_DIR, `${type}.html`), renderTemplate('directory', {
      title: `${title} — LalLal.com`,
      pageTitle: title,
      cards,
      type,
      count,
      basePath: BASE_PATH,
    }));
  }

  // Individual pages
  for (const item of businesses) {
    const v = item.validated;
    const detailHtml = renderTemplate('partials/business-detail', {
      name: v.name,
      category: v.category,
      description: v.description,
      address: v.address || '',
      phone: v.phone || '',
      email: v.email || '',
      website: v.website || '',
      hours: v.hours ? Object.entries(v.hours).map(([day, hrs]) =>
        `<tr><th>${day.charAt(0).toUpperCase() + day.slice(1)}</th><td>${hrs}</td></tr>`
      ).join('') : '<tr><td colspan="2">No hours listed</td></tr>',
      tags: (v.tags || []).map(t => `<span class="tag">${t}</span>`).join(''),
      lastVerified: v.last_verified ? `Last verified: ${v.last_verified}` : '',
    });

    const { dir, file, url, isVanity } = getBusinessOutputPath(item.slug);
    writeFile(path.join(dir, file), renderTemplate('detail', {
      title: `${v.name} — LalLal.com`,
      pageTitle: v.name,
      category: v.category,
      detailHtml,
      type: 'businesses',
      backUrl: '/businesses.html',
      backText: 'Businesses',
      canonicalUrl: `https://lalal.com${url}`,
      isVanity,
      basePath: BASE_PATH,
    }));
  }

  for (const item of groups) {
    const v = item.validated;
    const detailHtml = renderTemplate('partials/group-detail', {
      name: v.name,
      category: v.category,
      description: v.description,
      meetingTime: v.meeting_time || '',
      meetingLocation: v.meeting_location || '',
      contactPerson: v.contact_person || '',
      phone: v.phone || '',
      email: v.email || '',
      website: v.website || '',
      tags: (v.tags || []).map(t => `<span class="tag">${t}</span>`).join(''),
      lastVerified: v.last_verified ? `Last verified: ${v.last_verified}` : '',
    });

    const groupUrl = `${BASE_PATH}/groups/${item.slug}.html`;
    writeFile(path.join(PUBLIC_DIR, 'groups', `${item.slug}.html`), renderTemplate('detail', {
      title: `${v.name} — LalLal.com`,
      pageTitle: v.name,
      category: v.category,
      detailHtml,
      type: 'groups',
      backUrl: '/groups.html',
      backText: 'Groups',
      canonicalUrl: `https://lalal.com${groupUrl}`,
      isVanity: false,
      basePath: BASE_PATH,
    }));
  }

  for (const item of events) {
    const v = item.validated;
    const startDate = format(parse(v.date, 'yyyy-MM-dd', new Date()), 'EEEE d MMMM yyyy');
    const endDate = v.end_date ? ` – ${format(parse(v.end_date, 'yyyy-MM-dd', new Date()), 'EEEE d MMMM yyyy')}` : '';
    const detailHtml = renderTemplate('partials/event-detail', {
      name: v.name,
      category: v.category,
      description: v.description,
      date: `${startDate}${endDate}`,
      startTime: v.start_time || '',
      endTime: v.end_time || '',
      location: v.location,
      cost: v.cost || 'Free',
      bookingRequired: v.booking_required ? 'Yes' : 'No',
      bookingUrl: v.booking_url || '',
      recurring: v.recurring || '',
      tags: (v.tags || []).map(t => `<span class="tag">${t}</span>`).join(''),
      lastVerified: v.last_verified ? `Last verified: ${v.last_verified}` : '',
    });

    const eventUrl = `${BASE_PATH}/events/${item.slug}.html`;
    writeFile(path.join(PUBLIC_DIR, 'events', `${item.slug}.html`), renderTemplate('detail', {
      title: `${v.name} — LalLal.com`,
      pageTitle: v.name,
      category: v.category,
      detailHtml,
      type: 'events',
      backUrl: '/events.html',
      backText: 'Events',
      canonicalUrl: `https://lalal.com${eventUrl}`,
      isVanity: false,
      basePath: BASE_PATH,
    }));
  }

  for (const item of infoPages) {
    const v = item.validated;
    const detailHtml = renderTemplate('partials/info-detail', {
      name: v.name,
      category: v.category,
      description: v.description,
      location: v.location || '',
      tags: (v.tags || []).map(t => `<span class="tag">${t}</span>`).join(''),
      lastVerified: v.last_verified ? `Last verified: ${v.last_verified}` : '',
    });

    const infoUrl = `${BASE_PATH}/${item.slug}/`;
    writeFile(path.join(PUBLIC_DIR, item.slug, 'index.html'), renderTemplate('detail', {
      title: `${v.name} — LalLal.com`,
      pageTitle: v.name,
      category: v.category,
      detailHtml,
      type: 'info',
      backUrl: '/',
      backText: 'Discover',
      canonicalUrl: `https://lalal.com${infoUrl}`,
      isVanity: true,
      basePath: BASE_PATH,
    }));
  }

  // ─── Sitemap ───────────────────────────────────────────────────────────
  const baseUrl = 'https://lalal.com';
  const urls = [
    BASE_PATH + '/',
    BASE_PATH + '/businesses.html',
    BASE_PATH + '/groups.html',
    BASE_PATH + '/events.html',
    ...businesses.map(b => {
      const { url } = getBusinessOutputPath(b.slug);
      return url.replace(/^\//, '').replace(/\/$/, '/');
    }),
    ...groups.map(g => BASE_PATH + '/groups/' + g.slug + '.html'),
    ...events.map(e => BASE_PATH + '/events/' + e.slug + '.html'),
    ...infoPages.map(i => BASE_PATH + '/' + i.slug + '/'),
  ].map(u => `  <url><loc>${baseUrl}${u}</loc><changefreq>weekly</changefreq></url>`).join('\n');

  writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`);

  // ─── robots.txt ────────────────────────────────────────────────────────
  writeFile(path.join(PUBLIC_DIR, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: https://lalal.com${BASE_PATH}/sitemap.xml
`);

  // ─── PWA manifest ──────────────────────────────────────────────────────
  writeFile(path.join(PUBLIC_DIR, 'manifest.webmanifest'), JSON.stringify({
    name: 'LalLal.com — Community Directory',
    short_name: 'LalLal',
    description: 'Businesses, groups, events, and local history in Lalal, Victoria',
    start_url: BASE_PATH + '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#2d6a4f',
    icons: [
      { src: BASE_PATH + '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: BASE_PATH + '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }, null, 2));

  // ─── CNAME ─────────────────────────────────────────────────────────────
  writeFile(path.join(PUBLIC_DIR, 'CNAME'), 'lalal.com');

  // ─── Copy CSS to public ────────────────────────────────────────────────
  fs.copyFileSync(path.join(SRC_DIR, 'styles.css'), path.join(PUBLIC_DIR, 'styles.css'));

  console.log('✅ Build complete → public/');
}

build().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});