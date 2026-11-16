import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { FoxLogo } from './FoxLogo';
import { CONTACT_CHANNELS, PROFILE } from '../data/profile';

interface NavbarProps {
  currentPage?: string;
  onNavigate?: (section: string) => void;
  // Optional: warm a route's code-split chunk on hover/focus (best-effort prefetch).
  onPrefetch?: (routeKey: string) => void;
}

const NAV_LINKS = [
  { name: 'Research', key: 'research', href: '/research', note: 'Threads, labs, open questions' },
  { name: 'Work', key: 'work', href: '/work', note: 'Engineering case studies' },
  { name: 'Writing', key: 'writing', href: '/writing', note: 'Technical notes' },
  { name: 'About', key: 'about', href: '/about', note: 'Background and practice' },
];

// Which top-level link a route belongs to (articles sit under Writing, threads under Research).
const SECTION_OF: Record<string, string> = {
  research: 'research',
  thread: 'research',
  work: 'work',
  writing: 'writing',
  article: 'writing',
  about: 'about',
};

const EASE = [0.16, 1, 0.3, 1] as const;

export const Navbar: React.FC<NavbarProps> = ({ currentPage = 'home', onNavigate, onPrefetch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  const activeKey = SECTION_OF[currentPage.toLowerCase()] ?? null;
  // The indicator follows the pointer/focus and rests on the current section.
  const indicatorKey = hoveredKey ?? activeKey;

  // Ensure the mobile menu never gets left open across a route change (e.g. Back button)
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPage]);

  // Density change once the page has moved: the bar tightens over content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // While the menu is open: Escape closes it and returns focus to its trigger, the
  // page behind does not scroll, and widening past the mobile breakpoint closes it.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    const mq = window.matchMedia('(min-width: 768px)');
    const onWide = () => mq.matches && setMobileMenuOpen(false);
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    mq.addEventListener?.('change', onWide);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener?.('change', onWide);
    };
  }, [mobileMenuOpen]);

  const go = (name: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate?.(name);
  };

  return (
    <>
      <motion.header
        id="main-navbar"
        data-scrolled={scrolled || mobileMenuOpen}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
      >
        {/* Top subtle vignette: minimal edge falloff, keeping background content visible through floating glass navbar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/50 to-transparent pointer-events-none -z-10"
        />

        <div
          className={`w-full max-w-6xl lg:max-w-[1240px] xl:max-w-[1360px] mx-auto px-4 sm:px-8 pt-5 sm:pt-6 pointer-events-auto transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled ? '-translate-y-2 sm:-translate-y-2.5' : ''
          }`}
        >
          <nav
            id="navbar-container"
            aria-label="Primary"
            className="glass-nav relative rounded-2xl px-5 sm:px-8 lg:px-12 xl:px-14 py-3 sm:py-3.5 lg:py-4 flex items-center justify-between"
          >
            {/* Subtle top/upper-left glass reflection sheen */}
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.06] via-white/[0.015] to-transparent"
              aria-hidden="true"
            />
            {/* Subtle top specular hairline edge */}
            <div
              className="pointer-events-none absolute inset-x-5 sm:inset-x-8 lg:inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"
              aria-hidden="true"
            />
            {/* Brand Logo & Name Lockup */}
            <a
              id="brand-logo"
              href="/"
              className="group relative flex items-center gap-2.5 sm:gap-3 select-none pl-0.5 whitespace-nowrap"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigate?.('Home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-110 group-active:scale-95">
                <FoxLogo className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>
              <span className="text-white text-xs sm:text-[13px] font-semibold tracking-[0.2em] sm:tracking-[0.22em] uppercase leading-none transition-[letter-spacing] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:tracking-[0.26em]">
                <span className="hidden sm:inline">RAVINDU PAHASARA</span>
                <span className="sm:hidden">RP</span>
              </span>
            </a>

            {/* Desktop Navigation Links */}
            <div
              className="hidden md:flex items-center gap-1 lg:gap-2"
              onMouseLeave={() => setHoveredKey(null)}
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeKey === link.key;
                const showIndicator = indicatorKey === link.key;
                return (
                  <a
                    key={link.name}
                    id={`nav-link-${link.name.toLowerCase()}`}
                    href={link.href}
                    onClick={go(link.name)}
                    onMouseEnter={() => {
                      setHoveredKey(link.key);
                      onPrefetch?.(link.key);
                    }}
                    onFocus={() => {
                      setHoveredKey(link.key);
                      onPrefetch?.(link.key);
                    }}
                    onBlur={() => setHoveredKey(null)}
                    aria-current={currentPage.toLowerCase() === link.key ? 'page' : undefined}
                    className={`relative inline-flex items-center px-3 lg:px-3.5 py-2 text-sm tracking-wide leading-none rounded-lg transition-colors duration-200 ${
                      isActive ? 'text-white font-medium' : 'text-neutral-300 hover:text-white font-normal'
                    }`}
                  >
                    {/* One shared highlight glides between links (hover/focus), and
                        settles on the current section. */}
                    {showIndicator && (
                      <motion.span
                        layoutId="nav-indicator"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                        transition={
                          reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36, mass: 0.7 }
                        }
                      />
                    )}
                    <span className="relative">{link.name}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 -translate-x-1/2 -bottom-[3px] w-1 h-1 rounded-full bg-white"
                      />
                    )}
                  </a>
                );
              })}

              {/* "Contact" CTA Pill (navigation → real anchor) */}
              <a
                id="nav-cta-talk"
                href="/contact"
                onClick={go('Contact')}
                onMouseEnter={() => onPrefetch?.('contact')}
                onFocus={() => onPrefetch?.('contact')}
                aria-current={currentPage.toLowerCase() === 'contact' ? 'page' : undefined}
                className="glass-pill-btn ml-3 lg:ml-4 text-white text-sm font-normal px-5 py-2 rounded-xl cursor-pointer leading-none inline-flex items-center justify-center"
              >
                Contact
              </a>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              <a
                id="mobile-nav-cta-talk"
                href="/contact"
                onClick={go('Contact')}
                className="glass-pill-btn text-white text-xs px-3.5 py-2 rounded-lg inline-flex items-center justify-center"
              >
                Contact
              </a>

              <button
                id="mobile-menu-toggle"
                ref={menuToggleRef}
                type="button"
                onClick={() => {
                  const next = !mobileMenuOpen;
                  setMobileMenuOpen(next);
                  // Opening the menu is clear navigation intent: warm the route chunks.
                  if (next) NAV_LINKS.forEach((l) => onPrefetch?.(l.key));
                }}
                className="relative w-10 h-10 -mr-2 flex items-center justify-center text-neutral-200 hover:text-white rounded-lg active:scale-90 transition-transform"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-dropdown"
              >
                {/* Two bars that cross into a close mark */}
                <span aria-hidden="true" className="relative block w-5 h-3.5">
                  <span
                    className={`absolute left-0 right-0 h-[1.5px] bg-current rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mobileMenuOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-[3px]'
                    }`}
                  />
                  <span
                    className={`absolute left-0 right-0 h-[1.5px] bg-current rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mobileMenuOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-[3px]'
                    }`}
                  />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile menu: a full-screen sheet under the bar. Opaque enough to read on any
          page, large touch targets, entries arrive in sequence. */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-dropdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0.2 } }}
            transition={{ duration: 0.25 }}
            className="md:hidden fixed inset-0 z-40 bg-black/[0.92] overflow-y-auto overscroll-contain"
            style={{ WebkitBackdropFilter: 'blur(24px)', backdropFilter: 'blur(24px)' }}
          >
            <div className="min-h-full flex flex-col justify-between px-6 pt-28 pb-8">
              <ul className="list-none p-0 m-0 border-t border-white/10">
                {NAV_LINKS.map((link, i) => {
                  const isActive = activeKey === link.key;
                  return (
                    <motion.li
                      key={link.name}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.12, delay: 0 } }}
                      transition={{ duration: 0.55, delay: 0.05 + i * 0.06, ease: EASE }}
                      className="border-b border-white/10"
                    >
                      <a
                        href={link.href}
                        aria-current={currentPage.toLowerCase() === link.key ? 'page' : undefined}
                        onClick={go(link.name)}
                        className="group flex items-center gap-4 py-5 no-underline active:bg-white/[0.04] transition-colors"
                      >
                        <span className="w-7 text-[11px] font-mono text-neutral-500">0{i + 1}</span>
                        <span className="flex-1">
                          <span
                            className={`block text-[2rem] leading-none font-semibold tracking-tight ${
                              isActive ? 'text-white' : 'text-neutral-200'
                            }`}
                          >
                            {link.name}
                          </span>
                          <span className="block mt-2 text-xs text-neutral-500">{link.note}</span>
                        </span>
                        {isActive ? (
                          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                            Current
                          </span>
                        ) : (
                          <ArrowUpRight size={18} aria-hidden="true" className="text-neutral-500" />
                        )}
                      </a>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12, delay: 0 } }}
                transition={{ duration: 0.55, delay: 0.32, ease: EASE }}
                className="mt-10"
              >
                <a
                  href="/contact"
                  onClick={go('Contact')}
                  className="glass-cta-primary w-full px-6 py-4 rounded-2xl text-base font-medium text-white inline-flex items-center justify-between no-underline"
                >
                  <span>Get in touch</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <div className="mt-6 flex items-center justify-between text-xs text-neutral-400">
                  <div className="flex items-center gap-5">
                    {CONTACT_CHANNELS.filter((c) => c.external).map((c) => (
                      <a
                        key={c.id}
                        href={c.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 hover:text-white transition-colors"
                      >
                        {c.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
                    {PROFILE.location}
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
