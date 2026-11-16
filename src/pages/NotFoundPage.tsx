import React from 'react';
import { ArrowRight } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (key: string) => void;
}

const DESTINATIONS = [
  { key: 'Research', href: '/research', desc: 'Research threads and open questions' },
  { key: 'Writing', href: '/writing', desc: 'Published technical notes' },
  { key: 'Work', href: '/work', desc: 'Engineering case studies' },
  { key: 'Home', href: '/', desc: 'Start from the homepage' },
];

// Rendered for any unknown path. On production the server returns HTTP 404 with
// dist/404.html (noindex), and this view gives readers a way back in.
export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => (
  <section className="w-full min-h-[70vh] bg-black text-white pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-20 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-neutral-400 uppercase mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" aria-hidden="true" />
        <span>404 · Not found</span>
      </div>
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.12]">
        This page doesn’t exist.
      </h1>
      <p className="mt-5 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
        The link may be outdated, or the address mistyped.
      </p>
      <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {DESTINATIONS.map((d) => (
          <li key={d.key}>
            <a
              href={d.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(d.key);
              }}
              className="group flex items-center justify-between gap-4 p-5 rounded-2xl border border-white/10 bg-[#0c0c0f] hover:border-white/25 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span>
                <span className="block text-base font-semibold text-white">{d.key}</span>
                <span className="block mt-0.5 text-sm text-neutral-400">{d.desc}</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" className="text-neutral-500 group-hover:text-white transition-transform group-hover:translate-x-1" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
