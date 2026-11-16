/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { SelectedWork } from './components/SelectedWork';
import { EvidenceSection } from './components/EvidenceSection';
import { FeatureBanner } from './components/FeatureBanner';
import { Approach } from './components/Approach';
import { CurrentLabState } from './components/CurrentLabState';
import { Footer } from './components/Footer';
import { toPath, type PageView } from './lib/routes';
import { applyRouteMeta } from './lib/seo';
import { runViewTransition, installMorphCapture, takeMorphSource } from './lib/transition';
import { installGlint } from './lib/glint';

export type { PageView };

// Non-home routes are code-split: their JS (and route-only deps like react-markdown,
// which is used exclusively by ArticleReader) load on demand instead of shipping in the
// homepage entry bundle. The home shell (above) stays eager so the landing page has no
// loading flash. Each page is a named export, so we adapt it to a default for React.lazy.
const ResearchPage = lazy(() =>
  import('./pages/ResearchPage').then((m) => ({ default: m.ResearchPage })),
);
const WorkPage = lazy(() => import('./pages/WorkPage').then((m) => ({ default: m.WorkPage })));
const WritingPage = lazy(() =>
  import('./pages/WritingPage').then((m) => ({ default: m.WritingPage })),
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ArticleReader = lazy(() =>
  import('./pages/ArticleReader').then((m) => ({ default: m.ArticleReader })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

// Prefetch helpers: warm a route's chunk on clear intent (hover/focus/menu open) so
// navigation feels instant, without eagerly loading anything on the homepage.
const routeLoaders: Partial<Record<PageView, () => Promise<unknown>>> = {
  research: () => import('./pages/ResearchPage'),
  work: () => import('./pages/WorkPage'),
  writing: () => import('./pages/WritingPage'),
  about: () => import('./pages/AboutPage'),
  contact: () => import('./pages/ContactPage'),
  article: () => import('./pages/ArticleReader'),
  thread: () => import('./pages/ArticleReader'),
  notfound: () => import('./pages/NotFoundPage'),
};
export const prefetchRoute = (page: PageView): void => {
  routeLoaders[page]?.().catch(() => {
    /* prefetch is best-effort; the real navigation import handles any error */
  });
};

// Restrained Suspense fallback: a stable full-viewport black canvas matching the site
// background, so an instant chunk load shows no flash and a slow one shows no noise.
const RouteFallback: React.FC = () => (
  <div className="min-h-screen w-full bg-black" aria-hidden="true" />
);

interface RouteState {
  page: PageView;
  articleId?: string | null;
  threadId?: string | null;
}

// Friendly aliases that resolve to canonical thread ids (keeps older shared links working)
const THREAD_ALIASES: Record<string, string> = {
  memory: 'thread-01',
};

function parsePath(pathname: string): RouteState {
  const segments = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (segments.length === 0) return { page: 'home' };
  const [a, b, c] = segments;

  if (a === 'research') {
    if (b === 'threads' && c) {
      return { page: 'thread', threadId: THREAD_ALIASES[c] || c };
    }
    return { page: 'research' };
  }
  if (a === 'work') return { page: 'work' };
  if (a === 'writing') {
    if (b) return { page: 'article', articleId: b };
    return { page: 'writing' };
  }
  if (a === 'about') return { page: 'about' };
  if (a === 'contact') return { page: 'contact' };

  // Unknown path → explicit not-found view (served with HTTP 404 via dist/404.html)
  return { page: 'notfound' };
}

// Translate any legacy hash URL (#research, #thread/x, #essay/x, …) to a clean pathname
function legacyHashToPath(rawHash: string): string | null {
  const hash = rawHash.replace(/^#/, '');
  const lower = hash.toLowerCase();
  if (!hash || lower === 'home') return '/';
  if (lower === 'research') return '/research';
  if (lower === 'work') return '/work';
  if (lower === 'writing') return '/writing';
  if (lower === 'about') return '/about';
  if (lower === 'contact') return '/contact';
  if (lower === 'research/threads/memory') return '/research/threads/thread-01';
  if (lower.startsWith('essay/')) return `/writing/${hash.slice('essay/'.length)}`;
  if (lower.startsWith('writing/')) return `/writing/${hash.slice('writing/'.length)}`;
  if (lower.startsWith('thread/')) return `/research/threads/${hash.slice('thread/'.length)}`;
  return null;
}

export default function App() {
  const [route, setRoute] = useState<RouteState>({ page: 'home' });
  // True only while a route chunk is still downloading (shows the loading hairline).
  const [pending, setPending] = useState(false);
  const navSeq = useRef(0);

  // History-based routing: clean pathnames, working refresh/direct-entry (every route
  // is a prerendered file) and native Back/Forward via popstate.
  useEffect(() => {
    // One-time migration: rewrite any legacy hash URL to its clean pathname equivalent
    if (window.location.hash) {
      const migrated = legacyHashToPath(window.location.hash);
      if (migrated) {
        window.history.replaceState({}, '', migrated);
      }
    }

    setRoute(parsePath(window.location.pathname));

    // Back/Forward: load the destination chunk first, then cross-fade to it. The
    // browser restores the scroll position itself.
    const onPopState = async () => {
      const next = parsePath(window.location.pathname);
      const seq = ++navSeq.current;
      try {
        await routeLoaders[next.page]?.();
      } catch {
        // Route code is gone (a newer build was deployed): load the page fresh.
        window.location.reload();
        return;
      }
      if (seq !== navSeq.current) return;
      runViewTransition(() => flushSync(() => setRoute(next)));
    };
    window.addEventListener('popstate', onPopState);

    const removeMorph = installMorphCapture();
    const removeGlint = installGlint();
    return () => {
      window.removeEventListener('popstate', onPopState);
      removeMorph();
      removeGlint();
    };
  }, []);

  const navigateTo = useCallback(async (page: PageView, param?: string) => {
    // Captured synchronously: the title inside the element the user just activated.
    const morphFrom = takeMorphSource();
    const seq = ++navSeq.current;

    // Make sure the destination's code is present before the transition starts, so the
    // new page (never a blank fallback) is what fades in. Already-loaded chunks resolve
    // immediately; a slow one shows the loading hairline after a short grace period.
    const loader = routeLoaders[page];
    if (loader) {
      const timer = window.setTimeout(() => setPending(true), 140);
      try {
        await loader();
      } catch {
        // Route code is gone (a newer build was deployed while this tab was open):
        // fall back to a normal page load, which always gets the current build.
        window.location.assign(toPath(page, param));
        return;
      } finally {
        window.clearTimeout(timer);
        setPending(false);
      }
      if (seq !== navSeq.current) return; // a newer navigation superseded this one
    }

    const path = toPath(page, param);
    runViewTransition(() => {
      if (path !== window.location.pathname) {
        window.history.pushState({}, '', path);
      }
      flushSync(() =>
        setRoute({
          page,
          articleId: page === 'article' ? param ?? null : null,
          threadId: page === 'thread' ? param ?? null : null,
        }),
      );
      // A fragment (e.g. /work#case-devsecops) is scrolled to by the page itself.
      if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }, morphFrom);
  }, []);

  const handleNavClick = (sectionName: string) => {
    const key = sectionName.toLowerCase();
    if (key === 'home') {
      navigateTo('home');
    } else if (key === 'research') {
      navigateTo('research');
    } else if (key === 'work') {
      navigateTo('work');
    } else if (key === 'writing') {
      navigateTo('writing');
    } else if (key === 'about') {
      navigateTo('about');
    } else if (key === 'contact') {
      navigateTo('contact');
    }
  };

  // Keep document title, description, canonical, Open Graph/Twitter, and robots in
  // sync with the active route (client-side; see lib/seo.ts for crawler caveats).
  useEffect(() => {
    applyRouteMeta(route);
  }, [route]);

  const currentPage = route.page;
  const selectedArticleId = route.articleId ?? null;
  const selectedThreadId = route.threadId ?? null;

  // Changes whenever the visible page changes; re-keys the wrapper so the incoming
  // page plays its entrance once.
  const routeKey = `${currentPage}:${selectedArticleId ?? ''}:${selectedThreadId ?? ''}`;

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
    <div className="relative min-h-screen w-full bg-black text-white font-['Outfit',sans-serif] selection:bg-white selection:text-black">
      {pending && <div className="route-progress" role="progressbar" aria-label="Loading page" />}
      {/* Skip link: first tab stop, lets keyboard/screen-reader users jump past the
          fixed navigation straight to the page content. Visually hidden until focused. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-3 focus:left-3 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-black focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Shared Global Floating Glass Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavClick}
        onPrefetch={(key) => prefetchRoute(key as PageView)}
      />

      {/* Single main landmark wrapping the active route's content */}
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <div key={routeKey} className="page-enter">
      {/* Page Routing */}
      {currentPage === 'home' && (
        <>
          {/* Hero Section with Looped Video */}
          <Hero
            onExplore={() => navigateTo('research')}
            onContact={() => navigateTo('work')}
          />

          {/* What We Do - Services */}
          <Services onNavigate={navigateTo} />

          {/* Selected Work */}
          <SelectedWork onNavigate={navigateTo} />

          {/* Evidence: research thread → technical note → engineering pattern */}
          <EvidenceSection onNavigate={navigateTo} />

          {/* Philosophy & Craft Highlight Banner */}
          <FeatureBanner />

          {/* Our Approach */}
          <Approach />

          {/* Signature Lab Snapshot - Current Lab State */}
          <CurrentLabState onNavigate={navigateTo} />
        </>
      )}

      {/* Code-split routes: only the active one's chunk loads, on demand */}
      <Suspense fallback={<RouteFallback />}>
      {currentPage === 'research' && (
        <ResearchPage
          onNavigateThread={(threadId) => navigateTo('thread', threadId)}
          onNavigateEssay={(essayId) => navigateTo('article', essayId)}
          onContactClick={() => handleNavClick('contact')}
        />
      )}

      {currentPage === 'work' && (
        <WorkPage
          onNavigateEssay={(essayId) => navigateTo('article', essayId)}
          onContactClick={() => handleNavClick('contact')}
        />
      )}

      {currentPage === 'writing' && (
        <WritingPage
          onNavigateEssay={(essayId) => navigateTo('article', essayId)}
          onNavigateThread={(threadId) => navigateTo('thread', threadId)}
          onContactClick={() => handleNavClick('contact')}
        />
      )}

      {currentPage === 'about' && (
        <AboutPage
          onContactClick={() => handleNavClick('contact')}
          onNavigateResearch={() => navigateTo('research')}
          onNavigateWork={() => navigateTo('work')}
        />
      )}

      {currentPage === 'contact' && <ContactPage />}

      {currentPage === 'notfound' && (
        <NotFoundPage onNavigate={(key) => handleNavClick(key)} />
      )}

      {currentPage === 'article' && (
        <ArticleReader
          articleId={selectedArticleId || undefined}
          onBack={() => navigateTo('writing')}
          onNavigateThread={(threadId) => navigateTo('thread', threadId)}
          onNavigateEssay={(essayId) => navigateTo('article', essayId)}
        />
      )}

      {currentPage === 'thread' && (
        <ArticleReader
          threadId={selectedThreadId || undefined}
          onBack={() => navigateTo('research')}
          onNavigateThread={(threadId) => navigateTo('thread', threadId)}
          onNavigateEssay={(essayId) => navigateTo('article', essayId)}
        />
      )}
      </Suspense>
      </div>
      </main>

      {/* Shared Global Approved Footer across all pages */}
      <Footer onNavigate={handleNavClick} />
    </div>
    </MotionConfig>
  );
}
