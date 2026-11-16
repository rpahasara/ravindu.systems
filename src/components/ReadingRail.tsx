import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface Section {
  id: string;
  title: string;
}

interface ReadingRailProps {
  /** Element whose scroll progress is tracked (the <article>). */
  targetId: string;
  /** In-page sections; the rail of ticks appears when there are at least two. */
  sections?: Section[];
  onSelect?: (id: string) => void;
}

// Reading instruments for long-form pages:
//  - a hairline under the top edge that fills as the article is read (all sizes)
//  - on wide screens, a rail of ticks, one per section; the current section's tick
//    extends and shows its title, and every tick is a real link to that section.
// Rendered in a portal so page-enter transforms never affect the fixed positioning.
export const ReadingRail: React.FC<ReadingRailProps> = ({ targetId, sections = [], onSelect }) => {
  const barRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.getElementById(targetId);
      if (el && barRef.current) {
        const rect = el.getBoundingClientRect();
        const total = rect.height - window.innerHeight * 0.6;
        const done = Math.min(1, Math.max(0, (-rect.top + window.innerHeight * 0.25) / Math.max(1, total)));
        barRef.current.style.transform = `scaleX(${done.toFixed(4)})`;
      }
      // Current section: the last heading that has passed the upper third of the viewport.
      let current: string | null = null;
      for (const s of sections) {
        const h = document.getElementById(s.id);
        if (h && h.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s.id;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId, sections]);

  if (!mounted) return null;

  return createPortal(
    <>
      <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[2px] z-[60] pointer-events-none">
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-white/40 via-white to-white"
          style={{ transform: 'scaleX(0)', transition: 'transform 120ms linear' }}
        />
      </div>

      {sections.length >= 2 && (
        <nav
          aria-label="Section progress"
          className="hidden xl:block fixed left-6 2xl:left-10 top-1/2 -translate-y-1/2 z-30"
        >
          <ol className="list-none m-0 p-0 flex flex-col">
            {sections.map((s, i) => {
              const isActive = activeId === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelect?.(s.id);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className="group flex items-center gap-3 py-2.5 no-underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-px transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive ? 'w-9 bg-white' : 'w-4 bg-white/30 group-hover:w-7 group-hover:bg-white/70'
                      }`}
                    />
                    <span
                      className={`text-[11px] leading-tight max-w-[9.5rem] transition-all duration-300 ${
                        isActive
                          ? 'text-white opacity-100 translate-x-0'
                          : 'text-neutral-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-neutral-500 mr-1.5">0{i + 1}</span>
                      {s.title}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </>,
    document.body,
  );
};
