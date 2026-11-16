/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Lightweight, dependency-free route metadata for this Vite React SPA.
//
// applyRouteMeta() keeps <head> in sync during client-side navigation. Initial HTML
// for every published route is generated at build time by scripts/prerender.mjs from
// the same resolveRouteMeta(), so non-JS crawlers also receive route-level title,
// canonical, robots and Open Graph tags. Unknown paths are served dist/404.html
// (noindex) with an HTTP 404 status.

import { toPath, type PageView } from './routes';
import { RESEARCH_THREADS, ESSAYS } from '../data/siteData';

export const SITE = {
  origin: 'https://ravindu.systems',
  name: 'Ravindu Pahasara',
  defaultTitle: 'Ravindu Pahasara | Engineering Systems & Persistent Intelligence',
  defaultDescription:
    'DevOps, DevSecOps, and cloud engineering alongside independent R&D in persistent and governed AI systems.',
  // First-party branded social preview card (~1.9:1). Reliably returns 200; used as
  // the canonical Open Graph / Twitter image for every route.
  ogImage: 'https://ravindu.systems/og-preview.png',
} as const;

interface RouteInput {
  page: PageView;
  articleId?: string | null;
  threadId?: string | null;
}

export interface ResolvedMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  noindex: boolean;
  ogType: 'website' | 'article' | 'profile';
}

function clamp(text: string, max = 165): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trimEnd()}…`;
}

// Resolve the document metadata for a route from existing site data only.
export function resolveRouteMeta(route: RouteInput): ResolvedMeta {
  const canonical = (path: string) => `${SITE.origin}${path}`;

  switch (route.page) {
    case 'research':
      return {
        title: `Research | ${SITE.name}`,
        description:
          'Independent research into memory, identity, governance, verification, affect, relationship, and embodiment in persistent AI systems.',
        canonicalUrl: canonical(toPath('research')),
        noindex: false,
        ogType: 'website',
      };
    case 'work':
      return {
        title: `Engineering Work | ${SITE.name}`,
        description:
          'Cloud, platform, DevSecOps, reliability, automation, and infrastructure engineering work.',
        canonicalUrl: canonical(toPath('work')),
        noindex: false,
        ogType: 'website',
      };
    case 'writing':
      return {
        title: `Writing | ${SITE.name}`,
        description:
          'Technical essays on persistent AI systems, verification, memory, identity, and systems engineering.',
        canonicalUrl: canonical(toPath('writing')),
        noindex: false,
        ogType: 'website',
      };
    case 'about':
      return {
        title: `About | ${SITE.name}`,
        description:
          'Background, engineering practice, and research direction of Ravindu Pahasara.',
        canonicalUrl: canonical(toPath('about')),
        noindex: false,
        ogType: 'profile',
      };
    case 'contact':
      return {
        title: `Contact | ${SITE.name}`,
        description:
          'Contact Ravindu Pahasara regarding engineering, research, technical writing, or relevant professional conversations.',
        canonicalUrl: canonical(toPath('contact')),
        noindex: false,
        ogType: 'website',
      };
    case 'thread': {
      const thread = RESEARCH_THREADS.find((t) => t.id === route.threadId);
      if (!thread) {
        return {
          title: `Not Found | ${SITE.name}`,
          description: SITE.defaultDescription,
          canonicalUrl: canonical(toPath('research')),
          noindex: true,
          ogType: 'website',
        };
      }
      return {
        title: `${thread.title} | ${SITE.name}`,
        description: clamp(thread.description),
        canonicalUrl: canonical(toPath('thread', thread.id)),
        noindex: false,
        ogType: 'article',
      };
    }
    case 'article': {
      const essay = ESSAYS.find((e) => e.id === route.articleId || e.slug === route.articleId);
      if (!essay) {
        return {
          title: `Not Found | ${SITE.name}`,
          description: SITE.defaultDescription,
          canonicalUrl: canonical(toPath('writing')),
          noindex: true,
          ogType: 'website',
        };
      }
      return {
        title: `${essay.title} | ${SITE.name}`,
        description: clamp(essay.subtitle || essay.abstract),
        canonicalUrl: canonical(toPath('article', essay.slug)),
        noindex: false,
        ogType: 'article',
      };
    }
    case 'notfound':
      return {
        title: `Page Not Found | ${SITE.name}`,
        description: 'The page you requested does not exist on ravindu.systems.',
        canonicalUrl: `${SITE.origin}/`,
        noindex: true,
        ogType: 'website',
      };
    case 'home':
    default:
      return {
        title: SITE.defaultTitle,
        description: SITE.defaultDescription,
        canonicalUrl: `${SITE.origin}/`,
        noindex: false,
        ogType: 'website',
      };
  }
}

// --- head element upsert helpers -------------------------------------------

function upsertMetaByName(name: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertMetaByProperty(property: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

// A single dedicated JSON-LD slot for route-specific structured data (Article on
// writing routes). Passing null removes it. Injected client-side, so it benefits
// JS-rendering crawlers only — the static Person JSON-LD lives in index.html.
const ROUTE_JSONLD_ID = 'route-jsonld';
function upsertRouteJsonLd(data: object | null) {
  let el = document.getElementById(ROUTE_JSONLD_ID) as HTMLScriptElement | null;
  if (!data) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = ROUTE_JSONLD_ID;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

// Apply resolved metadata to the live document head. Explicitly writes robots each
// time so a not-found view's noindex can never persist after navigating to a valid
// route.
export function applyRouteMeta(route: RouteInput): void {
  const meta = resolveRouteMeta(route);

  document.title = meta.title;
  upsertMetaByName('description', meta.description);
  upsertMetaByName('robots', meta.noindex ? 'noindex,follow' : 'index,follow');

  upsertMetaByProperty('og:title', meta.title);
  upsertMetaByProperty('og:description', meta.description);
  upsertMetaByProperty('og:url', meta.canonicalUrl);
  upsertMetaByProperty('og:type', meta.ogType);
  upsertMetaByProperty('og:site_name', SITE.name);
  upsertMetaByProperty('og:image', SITE.ogImage);

  upsertMetaByName('twitter:title', meta.title);
  upsertMetaByName('twitter:description', meta.description);
  upsertMetaByName('twitter:image', SITE.ogImage);

  upsertCanonical(meta.canonicalUrl);

  // Article structured data for a real published essay. Only fields with reliable
  // stored values are included; datePublished is intentionally omitted (the dataset
  // stores no reliable publication date — never invent one).
  const essay =
    route.page === 'article'
      ? ESSAYS.find((e) => e.id === route.articleId || e.slug === route.articleId)
      : undefined;
  if (essay) {
    upsertRouteJsonLd({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: essay.title,
      description: meta.description,
      url: meta.canonicalUrl,
      mainEntityOfPage: meta.canonicalUrl,
      author: { '@type': 'Person', name: SITE.name, url: SITE.origin },
    });
  } else {
    upsertRouteJsonLd(null);
  }
}
