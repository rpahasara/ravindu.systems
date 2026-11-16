import React, { useEffect, useState } from 'react';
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

const TRACE_CSS = `
  .nf *{vector-effect:non-scaling-stroke}
  .nf .nf-path{vector-effect:none;stroke-dasharray:100;stroke-dashoffset:100;animation:nf-draw 1.6s cubic-bezier(.16,1,.3,1) .2s forwards}
  .nf-node{opacity:0;animation:nf-in .5s ease forwards}
  .nf-lost{stroke-dasharray:3 7;opacity:0;animation:nf-in .6s ease 1.5s forwards,dash-flow 1.6s linear 1.5s infinite}
  .nf-ring{transform-box:fill-box;transform-origin:center;opacity:0;animation:nf-in .6s ease 1.9s forwards,signal-breathe 3.2s ease-in-out 2.5s infinite}
  @keyframes nf-draw{to{stroke-dashoffset:0}}
  @keyframes nf-in{to{opacity:1}}
  @media (prefers-reduced-motion:reduce){.nf-path{stroke-dashoffset:0}.nf-node,.nf-lost,.nf-ring{opacity:1}}
`;

// Rendered for any unknown path. On production the server returns HTTP 404 with
// dist/404.html (noindex), and this view gives readers a way back in. The figure is
// the site's own vocabulary turned on itself: a request traced through the routes
// that do exist, ending at a node that was never there.
export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  // The requested path is read after mount so the prerendered shell and the first
  // client render agree.
  const [path, setPath] = useState('');
  useEffect(() => {
    const p = window.location.pathname;
    setPath(p.length > 48 ? `${p.slice(0, 45)}…` : p);
  }, []);

  return (
    <section className="w-full min-h-[80vh] bg-black text-white pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-20 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-neutral-400 uppercase mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" aria-hidden="true" />
          <span>404 · Not found</span>
        </div>

        {/* Request trace: resolved hops are solid, the missing one never arrives */}
        <div className="relative rounded-2xl border border-white/10 bg-[#08090b] overflow-hidden mb-12">
          <svg
            aria-hidden="true"
            viewBox="0 0 800 150"
            preserveAspectRatio="xMidYMid meet"
            className="block w-full h-auto"
            fill="none"
          >
            <style>{TRACE_CSS}</style>
            <g className="nf">
              <path className="nf-path" pathLength={100} d="M 40 75 H 250 V 45 H 470 V 75 H 560" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path className="nf-lost" d="M 572 75 H 716" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
              <circle className="nf-node" style={{ animationDelay: '.2s' }} cx="40" cy="75" r="5" fill="#fff" />
              <circle className="nf-node" style={{ animationDelay: '.7s' }} cx="250" cy="45" r="5" fill="#fff" />
              <circle className="nf-node" style={{ animationDelay: '1.1s' }} cx="470" cy="75" r="5" fill="#fff" />
              <circle className="nf-ring" cx="740" cy="75" r="14" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeDasharray="2 5" />
            </g>
          </svg>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/[0.06] border-t border-white/[0.06] m-0">
            <div className="bg-[#08090b] px-5 py-4 min-w-0">
              <dt className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Request</dt>
              <dd className="mt-1 m-0 text-sm font-mono text-white truncate">GET {path || '/'}</dd>
            </div>
            <div className="bg-[#08090b] px-5 py-4">
              <dt className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Status</dt>
              <dd className="mt-1 m-0 text-sm font-mono text-white">404 Not Found</dd>
            </div>
            <div className="bg-[#08090b] px-5 py-4">
              <dt className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">Verified</dt>
              <dd className="mt-1 m-0 text-sm font-mono text-neutral-300">No page at this address</dd>
            </div>
          </dl>
        </div>

        <h1 data-vt-title className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.05]">
          <span className="line-mask">
            <span>This page doesn’t exist.</span>
          </span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
          The link may be outdated, or the address mistyped. These do exist:
        </p>

        <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0">
          {DESTINATIONS.map((d, i) => (
            <li key={d.key}>
              <a
                href={d.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(d.key);
                }}
                className="glint group flex items-center justify-between gap-4 p-5 rounded-2xl border border-white/10 bg-[#0c0c0f] hover:border-white/25 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span className="flex items-baseline gap-4">
                  <span className="text-[11px] font-mono text-neutral-500">0{i + 1}</span>
                  <span>
                    <span className="block text-base font-semibold text-white">{d.key}</span>
                    <span className="block mt-0.5 text-sm text-neutral-400">{d.desc}</span>
                  </span>
                </span>
                <span className="arrow-loop arrow-loop-x text-neutral-500 group-hover:text-white transition-colors">
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
