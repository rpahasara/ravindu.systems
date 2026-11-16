/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Post-build checks for the static output (run after `npm run build`).
 * No test framework is needed: each check throws with a clear message.
 *
 *  - every sitemap URL has a prerendered file whose canonical/og:url match it,
 *    is indexable, and carries exactly one <title> and one canonical
 *  - every route's #root carries static semantic content (one <h1>, nav, real
 *    article title/abstract/sections/prose, case studies, threads), no scripts,
 *    no unpublished essays; the .js guard that hides it for JS visitors is in <head>
 *  - 404.html exists and is noindex
 *  - rss.xml lists every published essay, and only sitemap URLs
 *  - vercel.json has no catch-all rewrite (which would turn real 404s into soft 404s)
 */

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ESSAYS, RESEARCH_THREADS, WORK_CASE_STUDIES } from '../src/data/siteData.ts';
import { PROFILE } from '../src/data/profile.ts';
import { slugify } from '../src/lib/slug.ts';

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
// React's text escaping, for comparing data strings with rendered HTML.
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const stripTags = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// Inner HTML of <div id="root"> (the static fallback lives there).
const rootBody = (html) => {
  const start = html.indexOf('<div id="root">');
  const end = html.lastIndexOf('</div>', html.indexOf('</body>'));
  return start === -1 || end < start ? '' : html.slice(start + '<div id="root">'.length, end);
};
const published = ESSAYS.filter((e) => e.status === 'Published');
const bodies = new Map();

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

  // Crawler-visible body (static fallback inside #root).
  const body = rootBody(html);
  check(body.includes('<div data-prerender="">'), `${urlPath}: #root contains static fallback`);
  check(count(body, '<h1>') === 1, `${urlPath}: static body has exactly one <h1>`);
  check(body.includes('<main>') && body.includes('<nav aria-label="Primary">'), `${urlPath}: static body has <main> and primary <nav>`);
  check(['/research', '/work', '/writing', '/about', '/contact'].every((p) => body.includes(`href="${p}"`)), `${urlPath}: static body links to all main pages`);
  check(!/<script|\son[a-z]+=/i.test(body), `${urlPath}: static body has no scripts or inline handlers`);
  check(stripTags(body).length > 200, `${urlPath}: static body has meaningful text`);
  bodies.set(urlPath, body);
}

// --- static body content per route type -------------------------------------------
const homeBody = bodies.get('/') || '';
for (const e of published) {
  const body = bodies.get(`/writing/${e.slug}`) || '';
  check(body.includes(`<h1>${esc(e.title)}</h1>`), `article ${e.slug}: <h1> is the real title`);
  check(body.includes(esc(e.abstract)), `article ${e.slug}: abstract present`);
  for (const m of e.contentMarkdown.matchAll(/^###\s+(.+)$/gm)) {
    const t = m[1].trim();
    check(body.includes(`<h3 id="${slugify(t)}">${esc(t)}</h3>`), `article ${e.slug}: section "${t}" has matching anchor id`);
  }
  const firstPara = e.contentMarkdown.split(/\n\s*\n/).map((s) => s.trim()).find((s) => /^[A-Z]/.test(s) && !s.startsWith('#'));
  if (firstPara) check(body.includes(esc(firstPara.slice(0, 60))), `article ${e.slug}: article prose present`);
  check(homeBody.includes(`href="/writing/${e.slug}"`), `home: links to article ${e.slug}`);
}
for (const e of ESSAYS.filter((x) => x.status !== 'Published')) {
  check(!locs.some((l) => l.endsWith(`/writing/${e.slug}`)), `unpublished ${e.slug} not in sitemap`);
  for (const [p, b] of bodies) check(!b.includes(`/writing/${e.slug}"`), `${p}: no link to unpublished ${e.slug}`);
}
const workBody = bodies.get('/work') || '';
for (const c of WORK_CASE_STUDIES) {
  check(workBody.includes(`<h2>${esc(c.title)}</h2>`), `work: case study "${c.code}" title present`);
  check(homeBody.includes(`href="/work#${c.id}"`), `home: links to /work#${c.id}`);
  check(workBody.includes(`<article id="${c.id}">`), `work: static anchor target #${c.id} exists`);
}
for (const t of RESEARCH_THREADS) {
  check((bodies.get(`/research/threads/${t.id}`) || '').includes(`<h1>${esc(t.title)}</h1>`), `thread ${t.id}: <h1> is the real title`);
  check((bodies.get('/research') || '').includes(`href="/research/threads/${t.id}"`), `research: links to ${t.id}`);
}
check((bodies.get('/contact') || '').includes(`href="mailto:${PROFILE.email}"`), 'contact: email link present');

// --- JS guard: fallback hidden before first paint when JS runs ----------------------
{
  const html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  const guard = html.indexOf("classList.add('js')");
  const hide = html.indexOf('.js [data-prerender] { display: none; }');
  const firstCss = html.indexOf('rel="stylesheet"');
  check(guard !== -1 && hide !== -1, 'index.html has the .js guard script and hide rule');
  check(guard < html.indexOf('</head>') && (firstCss === -1 || guard < firstCss), '.js guard runs in <head> before stylesheets');
}

// --- 404 -------------------------------------------------------------------------
const notFound = path.join(dist, '404.html');
check(existsSync(notFound), '404.html exists');
if (existsSync(notFound)) {
  const html = readFileSync(notFound, 'utf8');
  check(/name="robots" content="noindex/.test(html), '404.html is noindex');
  check(count(rootBody(html), '<h1>') === 1, '404.html static body has one <h1>');
}

// --- RSS -------------------------------------------------------------------------
const rss = readFileSync(path.join(dist, 'rss.xml'), 'utf8');
const rssLinks = Array.from(rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)).map((m) => m[1]);
check(rssLinks.length === published.length, `rss.xml has ${published.length} items (found ${rssLinks.length})`);
for (const link of rssLinks) check(locs.includes(link), `rss item ${link} is in sitemap`);
check(rss.startsWith('<?xml'), 'rss.xml has XML declaration');

// --- hosting config --------------------------------------------------------------
const vercel = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const catchAll = (vercel.rewrites || []).some((r) => /^\/\(\.\*\)$|^\/:path\*$/.test(r.source));
check(!catchAll, 'vercel.json has no catch-all rewrite (unknown URLs must 404)');

console.log(`\nverify-dist: ${passes} passed, ${failures} failed`);
if (failures > 0) process.exit(1);
