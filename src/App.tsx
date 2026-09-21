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

export type PageView = 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  // Sync hash with page state for bookmarking and back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (!hash || hash === 'home') {
        setCurrentPage('home');
      } else if (hash === 'research') {
        setCurrentPage('research');
      } else if (hash === 'work') {
        setCurrentPage('work');
      } else if (hash === 'writing') {
        setCurrentPage('writing');
      } else if (hash === 'about') {
        setCurrentPage('about');
      } else if (hash.startsWith('essay/')) {
        const id = hash.replace('essay/', '');
        setSelectedArticleId(id);
        setCurrentPage('article');
      } else if (hash.startsWith('writing/')) {
        const id = hash.replace('writing/', '');
        setSelectedArticleId(id);
        setCurrentPage('article');
      } else if (hash === 'research/threads/memory') {
        setSelectedThreadId('thread-01');
        setCurrentPage('thread');
      } else if (hash.startsWith('thread/')) {
        const id = hash.replace('thread/', '');
        setSelectedThreadId(id);
        setCurrentPage('thread');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page: PageView, param?: string) => {
    setCurrentPage(page);
    if (page === 'article' && param) {
      setSelectedArticleId(param);
      window.location.hash = `essay/${param}`;
    } else if (page === 'thread' && param) {
      setSelectedThreadId(param);
      window.location.hash = `thread/${param}`;
    } else if (page === 'home') {
      window.location.hash = '';
    } else {
      window.location.hash = page;
    }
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
      // Scroll to contact section on current page
      const contactEl = document.getElementById('contact-cta') || document.querySelector('footer');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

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
          <SelectedWork />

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

      {currentPage === 'article' && (
        <ArticleReader
          articleId={selectedArticleId || undefined}
          onBack={() => navigateTo('writing')}
          onNavigateThread={(threadId) => navigateTo('thread', threadId)}
        />
      )}

      {currentPage === 'thread' && (
        <ArticleReader
          threadId={selectedThreadId || undefined}
          onBack={() => navigateTo('research')}
          onNavigateThread={(threadId) => navigateTo('thread', threadId)}
        />
      )}

      {/* Shared Global Approved Footer across all pages */}
      <Footer onNavigate={handleNavClick} />
    </div>
  );
}
