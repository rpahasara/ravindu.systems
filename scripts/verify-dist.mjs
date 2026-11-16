/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Post-build checks for the static output (run after `npm run build`).
 * No test framework is needed: each check throws with a clear message.
 *
 *  - every sitemap URL has a prerendered file whose canonical/og:url match it,
 *    is indexable, and carries exactly one <title> and one canonical
 *  - 404.html exists and is noindex
 *  - rss.xml lists every published essay, and only sitemap URLs
 *  - vercel.json has no catch-all rewrite (which would turn real 404s into soft 404s)
 */

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ESSAYS } from '../src/data/siteData.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ORIGIN = 'https://ravindu.systems';

let failures = 0;
let passes = 0;
const check = (ok, msg) => {
  if (ok) passes += 1;
  else {
    failures += 1;
    console.error(`FAIL  ${msg}`);
  }
};
const count = (hay, needle) => hay.split(needle).length - 1;
const attr = (html, re) => (html.match(re) || [])[1];

// --- sitemap + prerendered routes ----------------------------------------------
const sitemap = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
check(locs.length > 0, 'sitemap.xml has URLs');
check(new Set(locs).size === locs.length, 'sitemap.xml has no duplicate URLs');

for (const loc of locs) {
  const urlPath = loc.replace(ORIGIN, '') || '/';
  const file =
    urlPath === '/' ? path.join(dist, 'index.html') : path.join(dist, urlPath.slice(1), 'index.html');
  if (!existsSync(file)) {
    check(false, `${urlPath}: prerendered file missing (${path.relative(dist, file)})`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  check(count(html, '<title>') === 1, `${urlPath}: exactly one <title>`);
  check(count(html, 'rel="canonical"') === 1, `${urlPath}: exactly one canonical`);
  check(attr(html, /rel="canonical" href="([^"]+)"/) === loc, `${urlPath}: canonical matches sitemap`);
  check(attr(html, /property="og:url" content="([^"]+)"/) === loc, `${urlPath}: og:url matches sitemap`);
  check(/name="robots" content="index,follow"/.test(html), `${urlPath}: indexable`);
  check(/property="og:image" content="https:\/\//.test(html), `${urlPath}: absolute og:image`);
}

// --- 404 -------------------------------------------------------------------------
const notFound = path.join(dist, '404.html');
check(existsSync(notFound), '404.html exists');
if (existsSync(notFound)) {
  const html = readFileSync(notFound, 'utf8');
  check(/name="robots" content="noindex/.test(html), '404.html is noindex');
}

// --- RSS -------------------------------------------------------------------------
const rss = readFileSync(path.join(dist, 'rss.xml'), 'utf8');
const rssLinks = Array.from(rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)).map((m) => m[1]);
const published = ESSAYS.filter((e) => e.status === 'Published');
check(rssLinks.length === published.length, `rss.xml has ${published.length} items (found ${rssLinks.length})`);
for (const link of rssLinks) check(locs.includes(link), `rss item ${link} is in sitemap`);
check(rss.startsWith('<?xml'), 'rss.xml has XML declaration');

// --- hosting config --------------------------------------------------------------
const vercel = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const catchAll = (vercel.rewrites || []).some((r) => /^\/\(\.\*\)$|^\/:path\*$/.test(r.source));
check(!catchAll, 'vercel.json has no catch-all rewrite (unknown URLs must 404)');

console.log(`\nverify-dist: ${passes} passed, ${failures} failed`);
if (failures > 0) process.exit(1);
