import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { FoxLogo } from './FoxLogo';

interface NavbarProps {
  currentPage?: string;
  onNavigate?: (section: string) => void;
  // Optional: warm a route's code-split chunk on hover/focus (best-effort prefetch).
  onPrefetch?: (routeKey: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage = 'home', onNavigate, onPrefetch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  // Ensure the mobile menu never gets left open across a route change (e.g. Back button)
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPage]);

  // Escape closes the mobile menu (only while open) and returns focus to its trigger.
  // Listener is attached only when open, so there are no global side effects otherwise.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Research', key: 'research', href: '/research' },
    { name: 'Work', key: 'work', href: '/work' },
    { name: 'Writing', key: 'writing', href: '/writing' },
    { name: 'About', key: 'about', href: '/about' },
  ];

  return (
    <motion.header
      id="main-navbar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
    >
      {/* Top subtle vignette: minimal edge falloff, keeping background content visible through floating glass navbar */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/50 to-transparent pointer-events-none -z-10"
      />

      <div className="w-full max-w-6xl lg:max-w-[1240px] xl:max-w-[1360px] mx-auto px-4 sm:px-8 pt-5 sm:pt-6 pointer-events-auto">
        <nav
          id="navbar-container"
          aria-label="Primary"
          className="glass-nav relative rounded-2xl px-5 sm:px-8 lg:px-12 xl:px-14 py-3 sm:py-3.5 lg:py-4 flex items-center justify-between transition-all duration-300"
        >
          {/* Subtle top/upper-left macOS glass reflection sheen */}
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
            className="group flex items-center gap-2.5 sm:gap-3 transition-opacity select-none pl-0.5 whitespace-nowrap"
            onClick={(e) => {
              e.preventDefault();
              onNavigate?.('Home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {/* Iconic Fox Brand Mark - Clean, unframed product brand mark */}
            <FoxLogo className="w-5 h-5 sm:w-6 sm:h-6" />

            {/* Brand Typography */}
            <span className="text-white text-xs sm:text-[13px] font-semibold tracking-[0.2em] sm:tracking-[0.22em] uppercase transition-colors group-hover:text-neutral-200 leading-none">
              <span className="hidden sm:inline">RAVINDU PAHASARA</span>
              <span className="sm:hidden">RP</span>
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-7 lg:space-x-8 xl:space-x-9">
            {navLinks.map((link) => {
              const isActive = currentPage.toLowerCase() === link.key;
              return (
                <a
                  key={link.name}
                  id={`nav-link-${link.name.toLowerCase()}`}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate?.(link.name);
                  }}
                  onMouseEnter={() => onPrefetch?.(link.key)}
                  onFocus={() => onPrefetch?.(link.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center text-sm font-normal tracking-wide transition-colors duration-200 leading-none ${
                    isActive ? 'text-white font-medium' : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            {/* "Contact" CTA Pill (navigation → real anchor) */}
            <a
              id="nav-cta-talk"
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('Contact');
              }}
              onMouseEnter={() => onPrefetch?.('contact')}
              onFocus={() => onPrefetch?.('contact')}
              className="glass-pill-btn text-white text-sm font-normal px-5 py-2 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 leading-none inline-flex items-center justify-center"
            >
              Contact
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-3">
            <a
              id="mobile-nav-cta-talk"
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('Contact');
              }}
              className="glass-pill-btn text-white text-xs px-3.5 py-1.5 rounded-lg inline-flex items-center justify-center"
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
                if (next) navLinks.forEach((l) => onPrefetch?.(l.key));
              }}
              className="p-2 -mr-2 text-neutral-300 hover:text-white transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-dropdown"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-nav-dropdown"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-2 glass-nav rounded-2xl p-5 flex flex-col space-y-2"
            >
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  aria-current={currentPage.toLowerCase() === link.key ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate?.(link.name);
                  }}
                  className="text-neutral-300 hover:text-white text-base py-2 transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};
