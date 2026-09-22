/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { SelectedWork } from './components/SelectedWork';
import { FeatureBanner } from './components/FeatureBanner';
import { Approach } from './components/Approach';
import { CurrentLabState } from './components/CurrentLabState';
import { Footer } from './components/Footer';

import { ResearchPage } from './pages/ResearchPage';
import { WorkPage } from './pages/WorkPage';
import { WritingPage } from './pages/WritingPage';
import { AboutPage } from './pages/AboutPage';
import { ArticleReader } from './pages/ArticleReader';
import { ContactPage } from './pages/ContactPage';

export type PageView = 'home' | 'research' | 'work' | 'writing' | 'about' | 'contact' | 'article' | 'thread';

interface RouteState {
  page: PageView;
  articleId?: string | null;
  threadId?: string | null;
}

// Friendly aliases that resolve to canonical thread ids (keeps older shared links working)
const THREAD_ALIASES: Record<string, string> = {
  memory: 'thread-01',
};

// Clean pathname architecture:
//   /                          → home
//   /research                  → research overview
//   /research/threads/<id>     → research thread
//   /work                      → work
//   /writing                   → writing index
//   /writing/<slug>            → essay/article
//   /about                     → about
function toPath(page: PageView, param?: string): string {
  switch (page) {
    case 'research':
      return '/research';
    case 'work':
      return '/work';
    case 'writing':
      return '/writing';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'article':
      return param ? `/writing/${param}` : '/writing';
    case 'thread':
      return param ? `/research/threads/${param}` : '/research';
    case 'home':
    default:
      return '/';
  }
}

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

  // Unknown path → home (SPA fallback also routes here on direct entry)
  return { page: 'home' };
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

  // History-based routing: clean pathnames, working refresh/direct-entry (Vercel SPA
  // fallback rewrites all paths to index.html) and native Back/Forward via popstate.
  useEffect(() => {
    // One-time migration: rewrite any legacy hash URL to its clean pathname equivalent
    if (window.location.hash) {
      const migrated = legacyHashToPath(window.location.hash);
      if (migrated) {
        window.history.replaceState({}, '', migrated);
      }
    }

    setRoute(parsePath(window.location.pathname));

    const onPopState = () => setRoute(parsePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (page: PageView, param?: string) => {
    const path = toPath(page, param);
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setRoute({
      page,
      articleId: page === 'article' ? param ?? null : null,
      threadId: page === 'thread' ? param ?? null : null,
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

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

  const currentPage = route.page;
  const selectedArticleId = route.articleId ?? null;
  const selectedThreadId = route.threadId ?? null;

  return (
    <div className="relative min-h-screen w-full bg-black text-white font-['Outfit',sans-serif] selection:bg-white selection:text-black">
      {/* Shared Global Floating Glass Navigation */}
      <Navbar currentPage={currentPage} onNavigate={handleNavClick} />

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

          {/* Philosophy & Craft Highlight Banner */}
          <FeatureBanner />

          {/* Our Approach */}
          <Approach />

          {/* Signature Lab Snapshot - Current Lab State */}
          <CurrentLabState onNavigate={navigateTo} />
        </>
      )}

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

      {/* Shared Global Approved Footer across all pages */}
      <Footer onNavigate={handleNavClick} />
    </div>
  );
}
