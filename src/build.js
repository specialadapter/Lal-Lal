#!/usr/bin/env node
// Lal Lal static site generator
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

// First-party analytics endpoint (Cloudflare Worker — see worker/README.md).
// Empty = no script tag emitted at all, which is the default for previews.
const ANALYTICS_HOST = (process.env.ANALYTICS_HOST || '').trim().replace(/\/+$/, '');
const ANALYTICS_SITE = (process.env.ANALYTICS_SITE || 'lallal').trim();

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
  // New visual fields
  image: z.string().url().optional().or(z.literal('')),
  rating: z.number().min(0).max(5).optional(),
  review_count: z.number().int().min(0).optional(),
  price: z.string().optional(),
  price_period: z.string().optional(),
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
  slug: z.string().min(1).optional(),
  // Enhanced info page fields
  summary: z.string().min(50).optional(),
  images: z.array(z.object({
    url: z.string().url(),
    caption: z.string().min(1),
    credit: z.string().optional(),
    creditUrl: z.string().url().optional().or(z.literal('')),
  })).optional(),
  sections: z.array(z.object({
    heading: z.string().min(1),
    content: z.string().min(1),
    sources: z.array(z.object({
      title: z.string().min(1),
      url: z.string().url(),
      accessed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    })).optional(),
  })).optional(),
  references: z.array(z.object({
    title: z.string().min(1),
    url: z.string().url(),
    accessed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string().optional(),
  })).optional(),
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
      const slug = data.slug ? slugify(data.slug) : slugify(data.name);
      return { file, data, content, slug };
    });
}

function readSectionContent(sectionName) {
  const filePath = path.join(CONTENT_DIR, 'sections', `${sectionName}.md`);
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data } = matter(raw);
  return data;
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
  if (filePath.endsWith('.html')) content = injectAnalytics(content);
  fs.writeFileSync(filePath, content);
}

// Adds the first-party tracking beacon to every rendered page, just before
// </head>. Doing it here means a new template can never forget the tag.
function injectAnalytics(html) {
  if (!ANALYTICS_HOST || html.includes('data-analytics')) return html;
  const tag = `  <script defer data-analytics src="${ANALYTICS_HOST}/s.js" data-site="${ANALYTICS_SITE}"></script>\n`;
  return html.replace('</head>', `${tag}</head>`);
}

function getBusinessOutputPath(slug) {
  if (RESERVED_SLUGS.has(slug)) {
    return { dir: path.join(PUBLIC_DIR, 'businesses'), file: `${slug}.html`, url: `${BASE_PATH}/businesses/${slug}.html`, isVanity: false };
  }
  return { dir: path.join(PUBLIC_DIR, slug), file: 'index.html', url: `${BASE_PATH}/${slug}/`, isVanity: true };
}

function starsFromRating(rating) {
  if (rating === undefined || rating === null) return '';
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function getTypeBadge(type) {
  switch (type) {
    case 'businesses': return 'Business';
    case 'groups': return 'Group';
    case 'events': return 'Event';
    case 'info': return 'Info';
    default: return 'Listing';
  }
}

function getCategoryDisplayName(category, type) {
  const displays = {
    businesses: {
      cafe: 'Cafés', restaurant: 'Restaurants', pub: 'Pubs', accommodation: 'Accommodation',
      retail: 'Retail', 'farm-gate': 'Farm Gate', health: 'Health', professional: 'Professional',
      trades: 'Trades', automotive: 'Automotive', other: 'Other'
    },
    groups: {
      community: 'Community', sport: 'Sport', arts: 'Arts', environment: 'Environment',
      'health-support': 'Health Support', education: 'Education', seniors: 'Seniors',
      youth: 'Youth', emergency: 'Emergency', other: 'Other'
    },
    events: {
      market: 'Markets', workshop: 'Workshops', fundraiser: 'Fundraisers', festival: 'Festivals',
      meetup: 'Meetups', class: 'Classes', performance: 'Performances', other: 'Other'
    },
    info: {
      'natural-feature': 'Natural Features', heritage: 'Heritage', infrastructure: 'Infrastructure', cultural: 'Cultural'
    }
  };
  return displays[type]?.[category] || category;
}

function generateCategoryFilters(items, type) {
  const categories = new Map();
  for (const item of items) {
    const cat = item.validated.category;
    categories.set(cat, (categories.get(cat) || 0) + 1);
  }
  return Array.from(categories.entries())
    .map(([cat, count]) => `
      <label class="filter-option">
        <input type="checkbox" name="category" value="${cat}">
        <span>${getCategoryDisplayName(cat, type)}</span>
        <span style="margin-left:auto;color:var(--color-neutral-500);font-size:0.75rem;">(${count})</span>
      </label>
    `).join('');
}

// ─── Main Build ─────────────────────────────────────────────────────────────

async function build() {
  console.log('🔨 Building Lal Lal...');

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

  // Read section content (hero, etc.)
  const heroContent = readSectionContent('hero');

  // Homepage (directory with featured sections)
  const featuredBusinesses = businesses.slice(0, 6).map(item => {
    const v = item.validated;
    return renderTemplate('partials/card-service', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'businesses'),
      description: v.description.slice(0, 120) + '…',
      url: getBusinessOutputPath(item.slug).url,
      type: 'businesses',
      typeBadge: getTypeBadge('businesses'),
      image: v.image || '',
      noImage: v.image ? '' : 'true',
      rating: v.rating ?? '',
      reviewCount: v.review_count ?? '',
      stars: starsFromRating(v.rating),
      price: v.price || '',
    });
  }).join('');

  const featuredGroups = groups.slice(0, 6).map(item => {
    const v = item.validated;
    return renderTemplate('partials/card-expert', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'groups'),
      description: v.description.slice(0, 120) + '…',
      url: `${BASE_PATH}/groups/${item.slug}.html`,
      type: 'groups',
      typeBadge: getTypeBadge('groups'),
      image: v.image || '',
      noImage: v.image ? '' : 'true',
      rating: v.rating ?? '',
      reviewCount: v.review_count ?? '',
      stars: starsFromRating(v.rating),
      price: v.price || '',
    });
  }).join('');

  const featuredEvents = events.slice(0, 6).map(item => {
    const v = item.validated;
    return renderTemplate('partials/card-service', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'events'),
      description: v.description.slice(0, 120) + '…',
      url: `${BASE_PATH}/events/${item.slug}.html`,
      type: 'events',
      typeBadge: getTypeBadge('events'),
      image: v.image || '',
      noImage: v.image ? '' : 'true',
      rating: v.rating ?? '',
      reviewCount: v.review_count ?? '',
      stars: starsFromRating(v.rating),
      price: v.cost || '',
    });
  }).join('');

  const featuredInfo = infoPages.map(item => {
    const v = item.validated;
    return renderTemplate('partials/card-service', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'info'),
      description: v.description.slice(0, 120) + '…',
      url: `${BASE_PATH}/${item.slug}/`,
      type: 'info',
      typeBadge: getTypeBadge('info'),
      image: v.image || '',
      noImage: v.image ? '' : 'true',
      rating: '',
      reviewCount: '',
      stars: '',
      price: '',
    });
  }).join('');

  writeFile(path.join(PUBLIC_DIR, 'index.html'), renderTemplate('index', {
    title: 'Lal Lal — Community Directory for Lal Lal, Victoria',
    featuredBusinesses,
    featuredGroups,
    featuredEvents,
    featuredInfo,
    businessCount: businesses.length,
    groupCount: groups.length,
    eventCount: events.length,
    infoCount: infoPages.length,
    basePath: BASE_PATH,
    // Hero section content from content/sections/hero.md
    heroTitleLine1: heroContent.title_line_1 || 'Lal Lal',
    heroTitleLine2: heroContent.title_line_2 || 'Uncovered',
    heroSubtitle: heroContent.subtitle || 'Discover local businesses, community groups, upcoming events, and the stories that make this place home.',
    heroCtaText: heroContent.cta_text || 'Find local businesses',
    heroCtaUrl: heroContent.cta_url || '/businesses.html',
    heroCtaAriaLabel: heroContent.cta_aria_label || 'Find local businesses',
  }));

  // Directory pages
  const typeDescriptions = {
    businesses: 'businesses & services',
    groups: 'community groups',
    events: 'upcoming events',
  };

  for (const [type, items, title, plural, count] of [
    ['businesses', businesses, 'Businesses & Services', 'business', businesses.length],
    ['groups', groups, 'Community Groups', 'group', groups.length],
    ['events', events, 'Events Calendar', 'event', events.length],
  ]) {
    const cards = items.map(item => {
      const v = item.validated;
      let url;
      if (type === 'businesses') {
        url = getBusinessOutputPath(item.slug).url;
      } else {
        url = `${BASE_PATH}/${type}/${item.slug}.html`;
      }
      const template = type === 'groups' ? 'partials/card-expert' : 'partials/card-service';
      return renderTemplate(template, {
        name: v.name,
        category: getCategoryDisplayName(v.category, type),
        description: v.description.slice(0, 160) + '…',
        url,
        type,
        typeBadge: getTypeBadge(type),
        image: v.image || '',
        noImage: v.image ? '' : 'true',
        rating: v.rating ?? '',
        reviewCount: v.review_count ?? '',
        stars: starsFromRating(v.rating),
        price: type === 'events' ? (v.cost || '') : (v.price || ''),
      });
    }).join('');

    const categoryFilters = generateCategoryFilters(items, type);

    writeFile(path.join(PUBLIC_DIR, `${type}.html`), renderTemplate('directory', {
      title: `${title} — Lal Lal`,
      pageTitle: title,
      cards,
      type,
      count,
      pageDescription: `${count} ${typeDescriptions[type]} in and around Lalal, Victoria`,
      categories: categoryFilters,
      basePath: BASE_PATH,
    }));
  }

  // Individual pages
  for (const item of businesses) {
    const v = item.validated;
    const detailHtml = renderTemplate('partials/business-detail', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'businesses'),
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
      image: v.image || '',
      rating: v.rating ?? '',
      reviewCount: v.review_count ?? '',
      stars: starsFromRating(v.rating),
      price: v.price || '',
      pricePeriod: v.price_period || '',
      contact: [
        v.phone ? `<a href="tel:${v.phone}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${v.phone}</a>` : '',
        v.email ? `<a href="mailto:${v.email}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>${v.email}</a>` : '',
        v.website ? `<a href="${v.website}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>${v.website.replace(/^https?:\/\//, '')}</a>` : '',
      ].filter(Boolean).join(''),
    });

    const { dir, file, url, isVanity } = getBusinessOutputPath(item.slug);
    writeFile(path.join(dir, file), renderTemplate('detail', {
      title: `${v.name} — Lal Lal`,
      pageTitle: v.name,
      category: getCategoryDisplayName(v.category, 'businesses'),
      detailHtml,
      type: 'businesses',
      backUrl: '/businesses.html',
      backText: 'Businesses',
      canonicalUrl: `https://lallal.com${url}`,
      isVanity,
      basePath: BASE_PATH,
    }));
  }

  for (const item of groups) {
    const v = item.validated;
    const detailHtml = renderTemplate('partials/group-detail', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'groups'),
      description: v.description,
      meetingTime: v.meeting_time || '',
      meetingLocation: v.meeting_location || '',
      contactPerson: v.contact_person || '',
      phone: v.phone || '',
      email: v.email || '',
      website: v.website || '',
      tags: (v.tags || []).map(t => `<span class="tag">${t}</span>`).join(''),
      lastVerified: v.last_verified ? `Last verified: ${v.last_verified}` : '',
      image: v.image || '',
      rating: v.rating ?? '',
      reviewCount: v.review_count ?? '',
      stars: starsFromRating(v.rating),
    });

    const groupUrl = `${BASE_PATH}/groups/${item.slug}.html`;
    writeFile(path.join(PUBLIC_DIR, 'groups', `${item.slug}.html`), renderTemplate('detail', {
      title: `${v.name} — Lal Lal`,
      pageTitle: v.name,
      category: getCategoryDisplayName(v.category, 'groups'),
      detailHtml,
      type: 'groups',
      backUrl: '/groups.html',
      backText: 'Groups',
      canonicalUrl: `https://lallal.com${groupUrl}`,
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
      category: getCategoryDisplayName(v.category, 'events'),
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
      image: v.image || '',
      rating: v.rating ?? '',
      reviewCount: v.review_count ?? '',
      stars: starsFromRating(v.rating),
    });

    const eventUrl = `${BASE_PATH}/events/${item.slug}.html`;
    writeFile(path.join(PUBLIC_DIR, 'events', `${item.slug}.html`), renderTemplate('detail', {
      title: `${v.name} — Lal Lal`,
      pageTitle: v.name,
      category: getCategoryDisplayName(v.category, 'events'),
      detailHtml,
      type: 'events',
      backUrl: '/events.html',
      backText: 'Events',
      canonicalUrl: `https://lallal.com${eventUrl}`,
      isVanity: false,
      basePath: BASE_PATH,
    }));
  }

  // Helper: render info page sections with sources (footnote refs)
  function renderInfoSections(sections) {
    if (!sections || sections.length === 0) return '';
    return sections.map((section, sectionIndex) => {
      let sourcesHtml = '';
      if (section.sources && section.sources.length > 0) {
        sourcesHtml = `
        <div class="info-sources" aria-label="Sources for this section">
          ${section.sources.map((source, sourceIndex) => {
            const refNum = sourceIndex + 1;
            const tooltipId = `footnote-tooltip-${sectionIndex}-${sourceIndex}`;
            return `
            <cite class="info-source" data-source-title="${escapeHtml(source.title)}" data-source-url="${escapeHtml(source.url)}" data-source-accessed="${escapeHtml(source.accessed || '')}">
              <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener" class="footnote-ref" aria-describedby="${tooltipId}">[${refNum}]</a>
              <span id="${tooltipId}" class="footnote-tooltip" role="tooltip">
                <span class="footnote-tooltip-title">${escapeHtml(source.title)}</span>
                ${source.accessed ? `<span class="footnote-tooltip-accessed">Accessed ${escapeHtml(source.accessed)}</span>` : ''}
              </span>
            </cite>`;
          }).join('')}
        </div>`;
      }
      return `
      <section class="info-section" aria-labelledby="section-${sectionIndex}">
        <h2 id="section-${sectionIndex}">${escapeHtml(section.heading)}</h2>
        <div class="info-content">${section.content}</div>
        ${sourcesHtml}
      </section>`;
    }).join('');
  }

  // Helper: render info page image gallery
  function renderInfoImages(images) {
    if (!images || images.length === 0) return '';
    return `
    <div class="info-gallery" aria-label="Images">
      ${images.map(img => `
      <figure class="info-figure">
        <img src="${escapeHtml(img.url)}" alt="${escapeHtml(img.caption)}" loading="lazy" class="info-image">
        <figcaption class="info-caption">
          ${escapeHtml(img.caption)}
          ${img.credit ? `<span class="info-credit">— ${img.creditUrl ? `<a href="${escapeHtml(img.creditUrl)}" target="_blank" rel="noopener">${escapeHtml(img.credit)}</a>` : escapeHtml(img.credit)}</span>` : ''}
        </figcaption>
      </figure>`).join('')}
    </div>`;
  }

  // Helper: render info page references footer
  function renderInfoReferences(references) {
    if (!references || references.length === 0) return '';
    return `
    <footer class="info-references" aria-labelledby="references-heading">
      <h2 id="references-heading">References &amp; Acknowledgments</h2>
      <p class="references-acknowledgment">
        We deeply appreciate the contributions of the individuals and organisations whose publicly available work has made this page possible. If you are a rights holder and would like content removed or corrected, please use the <strong>Add Listing</strong> button in the top-right corner to submit a request. We apologise in advance for any errors or omissions that may have been introduced during the AI-assisted compilation of this information.
      </p>
      <ol class="references-list">
        ${references.map((ref, index) => `
        <li class="reference-item">
          <cite>
            <a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener">${escapeHtml(ref.title)}</a>
            ${ref.accessed ? `<span class="reference-accessed"> (accessed ${escapeHtml(ref.accessed)})</span>` : ''}
            ${ref.note ? `<span class="reference-note">${escapeHtml(ref.note)}</span>` : ''}
          </cite>
        </li>`).join('')}
      </ol>
    </footer>`;
  }

  // Helper: escape HTML
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  for (const item of infoPages) {
    const v = item.validated;
    
    // Pre-render complex fields
    const summaryHtml = v.summary ? `
    <div class="info-summary" role="complementary" aria-labelledby="summary-heading">
      <h2 id="summary-heading" class="visually-hidden">Summary</h2>
      <p>${escapeHtml(v.summary)}</p>
    </div>` : '';
    
    const imagesHtml = renderInfoImages(v.images);
    const sectionsHtml = renderInfoSections(v.sections);
    const referencesHtml = renderInfoReferences(v.references);

    const detailHtml = renderTemplate('partials/info-detail', {
      name: v.name,
      category: getCategoryDisplayName(v.category, 'info'),
      description: v.description,
      location: v.location || '',
      tags: (v.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join(''),
      lastVerified: v.last_verified ? `Last verified: ${v.last_verified}` : '',
      image: v.image || '',
      summaryHtml,
      imagesHtml,
      sectionsHtml,
      referencesHtml,
    });

    const infoUrl = `${BASE_PATH}/${item.slug}/`;
    writeFile(path.join(PUBLIC_DIR, item.slug, 'index.html'), renderTemplate('detail', {
      title: `${v.name} — Lal Lal`,
      pageTitle: v.name,
      category: getCategoryDisplayName(v.category, 'info'),
      detailHtml,
      type: 'info',
      backUrl: '/',
      backText: 'Discover',
      canonicalUrl: `https://lallal.com${infoUrl}`,
      isVanity: true,
      basePath: BASE_PATH,
    }));
  }

  // ─── Sitemap ───────────────────────────────────────────────────────────
  const baseUrl = 'https://lallal.com';
  const urls = [
    BASE_PATH + '/',
    BASE_PATH + '/businesses.html',
    BASE_PATH + '/groups.html',
    BASE_PATH + '/events.html',
    ...businesses.map(b => {
      const { url } = getBusinessOutputPath(b.slug);
      return url.replace(/\/$/, '/');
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

Sitemap: https://lallal.com${BASE_PATH}/sitemap.xml
`);

  // ─── PWA manifest ──────────────────────────────────────────────────────
  writeFile(path.join(PUBLIC_DIR, 'manifest.webmanifest'), JSON.stringify({
    name: 'Lal Lal — Community Directory',
    short_name: 'Lal Lal',
    description: 'Businesses, groups, events, and local history in Lal Lal, Victoria',
    start_url: BASE_PATH + '/',
    display: 'standalone',
    background_color: '#f4f3f8',
    theme_color: '#7a00df',
    icons: [
      { src: BASE_PATH + '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: BASE_PATH + '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }, null, 2));

  // ─── CNAME ─────────────────────────────────────────────────────────────
  writeFile(path.join(PUBLIC_DIR, 'CNAME'), 'lallal.com');

  // ─── Copy CSS to public ────────────────────────────────────────────────
  fs.copyFileSync(path.join(SRC_DIR, 'styles.css'), path.join(PUBLIC_DIR, 'styles.css'));

  console.log(`📊 Analytics: ${ANALYTICS_HOST ? ANALYTICS_HOST : 'disabled (ANALYTICS_HOST not set)'}`);
  console.log('✅ Build complete → public/');
}

build().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});