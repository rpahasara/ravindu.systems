import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { FoxLogo } from './FoxLogo';
import { CONTACT_CHANNELS, PROFILE } from '../data/profile';

interface FooterProps {
  onNavigate?: (section: string) => void;
}

const SITE_LINKS = [
  { name: 'Research', href: '/research' },
  { name: 'Work', href: '/work' },
  { name: 'Writing', href: '/writing' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

const linkClass =
  'link-u inline-flex items-center gap-1.5 py-1.5 text-neutral-400 hover:text-white rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';

// Local time where the work happens. Rendered after mount (so prerendered and client
// markup agree) and refreshed each minute.
function useLocalTime(timeZone: string): string {
  const [time, setTime] = useState('');
  useEffect(() => {
    const format = () => {
      try {
        setTime(
          new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }).format(
            new Date(),
          ),
        );
      } catch {
        setTime('');
      }
    };
    format();
    const id = window.setInterval(format, 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const localTime = useLocalTime('Asia/Colombo');

  return (
    <footer
      id="main-footer"
      className="w-full bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-14 sm:pt-16 lg:pt-20 pb-6 sm:pb-8"
    >
      <div className="w-full max-w-[1600px] mx-auto pt-8 border-t border-white/[0.08] flex flex-col gap-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
          {/* Brand & Positioning */}
          <div className="sm:col-span-2 lg:col-span-6 flex flex-col gap-2">
            <a
              id="footer-brand-logo"
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('Home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group self-start flex items-center gap-2.5 text-white text-xs sm:text-[13px] font-semibold tracking-[0.22em] uppercase select-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-110">
                <FoxLogo className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <span className="transition-[letter-spacing] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:tracking-[0.26em]">
                {PROFILE.name}
              </span>
            </a>
            <p className="text-neutral-400 text-xs font-normal">{PROFILE.positioning}</p>
            <p className="text-neutral-500 text-xs font-normal max-w-md leading-relaxed mt-1">
              Research implementations and repositories are private. This site publishes the questions, designs,
              and findings.
            </p>
          </div>

          {/* Site navigation */}
          <nav aria-label="Footer" className="lg:col-span-3">
            <h2 className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-3">Site</h2>
            <ul className="flex flex-col items-start text-xs sm:text-[13px] list-none p-0 m-0">
              {SITE_LINKS.map((l) => (
                <li key={l.name}>
                  <a
                    id={`footer-link-${l.name.toLowerCase()}`}
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate?.(l.name);
                    }}
                    className={linkClass}
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact channels: the same list the contact page uses */}
          <div className="lg:col-span-3">
            <h2 className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-3">Contact</h2>
            <ul className="flex flex-col items-start text-xs sm:text-[13px] list-none p-0 m-0">
              {CONTACT_CHANNELS.map((c) => (
                <li key={c.id}>
                  <a
                    id={`footer-link-${c.id}`}
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`${linkClass} break-all`}
                  >
                    {c.id === 'email' ? c.value : c.label}
                    {c.external && (
                      <>
                        <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </>
                    )}
                  </a>
                </li>
              ))}
              <li>
                <a id="footer-link-rss" href="/rss.xml" className={linkClass}>
                  RSS feed
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom line */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-white/[0.04] text-[11px] sm:text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {PROFILE.name}. All rights reserved.
          </span>
          <div className="flex items-center gap-5">
            <span className="font-mono text-[10.5px] tracking-wider">
              {PROFILE.location}
              {localTime && (
                <>
                  {' · '}
                  <time className="text-neutral-400">{localTime}</time> local
                </>
              )}
            </span>
            <button
              id="footer-back-to-top"
              type="button"
              onClick={() => {
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
                document.getElementById('main-content')?.focus({ preventScroll: true });
              }}
              className="group inline-flex items-center gap-2 py-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span>Back to top</span>
              <span className="w-6 h-6 rounded-full border border-white/15 flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-white group-hover:text-black group-hover:border-white group-hover:-translate-y-0.5">
                <ArrowUp size={12} aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
