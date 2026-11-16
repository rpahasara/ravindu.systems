/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Build-time static prerendering.
 *
 * Runs after `vite build`. Reads the built dist/index.html shell (hashed asset tags
 * + the SEO marker block), then for every REAL published route regenerates the block
 * between <!-- seo:start --> / <!-- seo:end --> with route-specific metadata and writes
 * dist/<route>/index.html. Non-JS crawlers therefore receive correct initial metadata
 * plus static semantic body content inside #root (src/lib/staticBody.tsx); the browser
 * still loads the same React app, which replaces that fallback (assets are root-relative).
 *
 * Source of truth: resolveRouteMeta() / SITE from src/lib/seo.ts — the exact resolver
 * the client uses for SPA navigation. Executed with tsx (dev dependency), Linux/Vercel
 * safe (Node path/url APIs only, no shell/OS assumptions).
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { resolveRouteMeta, SITE } from '../src/lib/seo.ts';
import { toPath } from '../src/lib/routes.ts';
import { RESEARCH_THREADS, ESSAYS } from '../src/data/siteData.ts';
import { PROFILE } from '../src/data/profile.ts';
import { renderStaticBody, PUBLISHED_ESSAYS } from '../src/lib/staticBody.tsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const shellPath = path.join(distDir, 'index.html');

const SEO_START = '<!-- seo:start -->';
const SEO_END = '<!-- seo:end -->';

// Person structured data (mirrors the static default in index.html). Homepage-level,
// homepage + all prerendered pages carry it; only verified public fields.
const PERSON_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PROFILE.name,
  url: SITE.origin,
  jobTitle: PROFILE.role,
  description: SITE.defaultDescription,
  sameAs: [PROFILE.github, PROFILE.linkedin],
};

// --- escaping ---------------------------------------------------------------
const escAttr = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const escText = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// JSON embedded in <script>: neutralize any "</script>" and "<" safely.
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

// The complete SEO <head> block for one resolved route.
function buildSeoBlock(meta, extraJsonLd) {
  const lines = [
    `<title>${escText(meta.title)}</title>`,
    `<meta name="description" content="${escAttr(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex,follow' : 'index,follow'}" />`,
    // A noindex page (404) gets no canonical: pointing it at the homepage would send
    // search engines a conflicting signal.
    ...(meta.noindex ? [] : [`<link rel="canonical" href="${escAttr(meta.canonicalUrl)}" />`]),
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:site_name" content="${escAttr(SITE.name)}" />`,
    `<meta property="og:title" content="${escAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escAttr(meta.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escAttr(SITE.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escAttr(SITE.ogImage)}" />`,
    `<script type="application/ld+json">${jsonLd(PERSON_JSONLD)}</script>`,
  ];
  if (extraJsonLd) {
    lines.push(
      `<script type="application/ld+json" id="route-jsonld">${jsonLd(extraJsonLd)}</script>`,
    );
  }
  return lines.join('\n    ');
}

// BlogPosting for a published essay (factual fields only; no invented datePublished).
function articleJsonLd(essay, meta) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: essay.title,
    description: meta.description,
    url: meta.canonicalUrl,
    mainEntityOfPage: meta.canonicalUrl,
    author: { '@type': 'Person', name: SITE.name, url: SITE.origin },
    isPartOf: { '@type': 'Blog', name: `Writing | ${SITE.name}`, url: `${SITE.origin}/writing` },
  };
}

// --- route list (real, published only) --------------------------------------
const routes = [
  { input: { page: 'home' }, urlPath: '/' },
  { input: { page: 'research' }, urlPath: toPath('research') },
  { input: { page: 'work' }, urlPath: toPath('work') },
  { input: { page: 'writing' }, urlPath: toPath('writing') },
  { input: { page: 'about' }, urlPath: toPath('about') },
  { input: { page: 'contact' }, urlPath: toPath('contact') },
  ...RESEARCH_THREADS.map((t) => ({
    input: { page: 'thread', threadId: t.id },
    urlPath: toPath('thread', t.id),
  })),
  // Published essays only: drafts/in-review notes get no page, sitemap entry or feed item.
  ...PUBLISHED_ESSAYS.map((e) => ({
    input: { page: 'article', articleId: e.slug },
    urlPath: toPath('article', e.slug),
  })),
];

// --- generate ---------------------------------------------------------------
const shell = readFileSync(shellPath, 'utf8');
const startIdx = shell.indexOf(SEO_START);
const endIdx = shell.indexOf(SEO_END);
if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
  throw new Error(
    `prerender: SEO markers not found in dist/index.html (${SEO_START} / ${SEO_END}). Aborting.`,
  );
}
const prefix = shell.slice(0, startIdx + SEO_START.length);
const suffixShell = shell.slice(endIdx);

// Crawler-visible body: static semantic content for the route is placed inside the
// empty React root (see src/lib/staticBody.tsx for how it stays invisible with JS on).
const ROOT_EMPTY = '<div id="root"></div>';
if (!suffixShell.includes(ROOT_EMPTY)) {
  throw new Error(`prerender: ${ROOT_EMPTY} not found in dist/index.html. Aborting.`);
}
const suffixFor = (input) =>
  suffixShell.replace(ROOT_EMPTY, () => `<div id="root">${renderStaticBody(input)}</div>`);

function outFileFor(urlPath) {
  if (urlPath === '/') return path.join(distDir, 'index.html');
  // strip leading slash, join, add index.html so /research -> dist/research/index.html
  return path.join(distDir, urlPath.replace(/^\//, ''), 'index.html');
}

let count = 0;
for (const route of routes) {
  const meta = resolveRouteMeta(route.input);
  if (meta.noindex) {
    // Defensive: a real published route must never resolve to noindex. If it does,
    // the datasets and this route list disagree — fail the build loudly.
    throw new Error(`prerender: route ${route.urlPath} resolved to noindex — refusing to emit.`);
  }
  let extra = null;
  if (route.input.page === 'article') {
    const essay = ESSAYS.find(
      (e) => e.id === route.input.articleId || e.slug === route.input.articleId,
    );
    if (essay) extra = articleJsonLd(essay, meta);
  }
  const block = `\n    ${buildSeoBlock(meta, extra)}\n    `;
  const html = prefix + block + suffixFor(route.input);

  const outFile = outFileFor(route.urlPath);
  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, html, 'utf8');
  count += 1;
  console.log(`prerendered ${route.urlPath.padEnd(40)} -> ${path.relative(distDir, outFile)}`);
}

// --- 404 page ------------------------------------------------------------------
// Served by the host for any path without a file (HTTP 404). Same app shell, so the
// client renders the not-found view; metadata is noindex.
{
  const meta = resolveRouteMeta({ page: 'notfound' });
  writeFileSync(path.join(distDir, '404.html'), prefix + `\n    ${buildSeoBlock(meta, null)}\n    ` + suffixFor({ page: 'notfound' }), 'utf8');
  console.log(`prerendered ${'(not found)'.padEnd(40)} -> 404.html`);
}

// --- sitemap.xml -------------------------------------------------------------
// Generated from the same route list, so it cannot drift from published content.
// No <lastmod>: the dataset stores no reliable per-page modification dates.
{
  const urls = routes
    .map((r) => `  <url>\n    <loc>${escText(resolveRouteMeta(r.input).canonicalUrl)}</loc>\n  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf8');
  console.log(`generated sitemap.xml (${routes.length} URLs)`);
}

// --- rss.xml -------------------------------------------------------------------
// Published technical notes only. <pubDate> is omitted (optional in RSS 2.0) because
// essays store only a year; inventing a full date would be inaccurate.
{
  const items = PUBLISHED_ESSAYS.map((e) => {
      const url = resolveRouteMeta({ page: 'article', articleId: e.slug }).canonicalUrl;
      return [
        '    <item>',
        `      <title>${escText(e.title)}</title>`,
        `      <link>${escText(url)}</link>`,
        `      <guid isPermaLink="true">${escText(url)}</guid>`,
        `      <description>${escText(e.abstract)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');
  const rss = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escText(`Writing | ${SITE.name}`)}</title>`,
    `    <link>${SITE.origin}/writing</link>`,
    '    <description>Technical notes on persistent AI systems, verification, memory, identity, and systems engineering.</description>',
    '    <language>en</language>',
    `    <atom:link href="${SITE.origin}/rss.xml" rel="self" type="application/rss+xml" />`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
  writeFileSync(path.join(distDir, 'rss.xml'), rss, 'utf8');
  console.log('generated rss.xml');
}

console.log(`\nprerender: emitted ${count} route HTML files + 404.html, sitemap.xml, rss.xml.`);
