/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Build-time static prerendering.
 *
 * Runs after `vite build`. Reads the built dist/index.html shell (hashed asset tags
 * + the SEO marker block), then for every REAL published route regenerates the block
 * between <!-- seo:start --> / <!-- seo:end --> with route-specific metadata and writes
 * dist/<route>/index.html. Non-JS crawlers therefore receive correct initial metadata;
 * the browser still loads and hydrates the same React app (assets are root-relative).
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
  name: 'Ravindu Pahasara',
  url: 'https://ravindu.systems',
  jobTitle: 'DevOps / DevSecOps / Cloud Engineer',
  description:
    'DevOps, DevSecOps, and cloud engineering alongside independent R&D in persistent and governed AI systems.',
  sameAs: ['https://github.com/rpahasara', 'https://www.linkedin.com/in/rpn8/'],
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
    `<link rel="canonical" href="${escAttr(meta.canonicalUrl)}" />`,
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
  ...ESSAYS.map((e) => ({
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
const suffix = shell.slice(endIdx);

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
  const html = prefix + block + suffix;

  const outFile = outFileFor(route.urlPath);
  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, html, 'utf8');
  count += 1;
  console.log(`prerendered ${route.urlPath.padEnd(40)} -> ${path.relative(distDir, outFile)}`);
}

console.log(`\nprerender: emitted ${count} route HTML files.`);
