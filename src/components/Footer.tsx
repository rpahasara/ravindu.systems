import React from 'react';
import { FoxLogo } from './FoxLogo';

interface FooterProps {
  onNavigate?: (section: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer id="main-footer" className="w-full bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-14 sm:pt-16 md:pt-18 lg:pt-20 pb-6 sm:pb-8 md:pb-8">
      <div className="w-full max-w-[1600px] mx-auto pt-8 border-t border-white/[0.08] flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Brand & Positioning */}
          <div className="flex flex-col gap-1.5">
            <a
              id="footer-brand-logo"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group flex items-center gap-2.5 text-white text-xs sm:text-[13px] font-semibold tracking-[0.22em] uppercase transition-opacity hover:opacity-80 select-none"
            >
              <FoxLogo className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>RAVINDU PAHASARA</span>
            </a>
            <p className="text-neutral-400 text-xs font-normal">
              DevOps / DevSecOps / Cloud · Independent AI Systems R&D
            </p>
          </div>

          {/* Nav & External Links */}
          <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs sm:text-[13px] text-neutral-400">
            <a
              id="footer-link-research"
              href="#selected-work"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('selected-work')?.scrollIntoView({ behavior: 'smooth' });
                onNavigate?.('Research');
              }}
              className="hover:text-white transition-colors"
            >
              Research
            </a>
            <a
              id="footer-link-work"
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('Work');
              }}
              className="hover:text-white transition-colors"
            >
              Work
            </a>
            <a
              id="footer-link-writing"
              href="#writing"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('Writing');
              }}
              className="hover:text-white transition-colors"
            >
              Writing
            </a>
            <a
              id="footer-link-about"
              href="#approach"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('approach')?.scrollIntoView({ behavior: 'smooth' });
                onNavigate?.('About');
              }}
              className="hover:text-white transition-colors"
            >
              About
            </a>
            <a
              id="footer-link-contact"
              href="#contact-cta"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('contact-cta')?.scrollIntoView({ behavior: 'smooth' });
                onNavigate?.('Contact');
              }}
              className="hover:text-white transition-colors"
            >
              Contact
            </a>
            <a
              id="footer-link-github"
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors text-neutral-400 hover:text-neutral-200"
            >
              GitHub
            </a>
            <a
              id="footer-link-linkedin"
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors text-neutral-400 hover:text-neutral-200"
            >
              LinkedIn
            </a>
          </div>
        </div>

        {/* Bottom copyright & tagline */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 border-t border-white/[0.04] text-[11px] sm:text-xs text-neutral-500">
          <span>© 2026 Ravindu Pahasara. All rights reserved.</span>
          <span>Engineered with care. Built for clarity, continuity, and resilience.</span>
        </div>
      </div>
    </footer>
  );
};
