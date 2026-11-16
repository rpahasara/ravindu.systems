import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { toPath } from '../lib/routes';
import { RESEARCH_THREADS } from '../data/siteData';
import { ContinuityScene, PHASES, type ScenePointer } from './ContinuityScene';

import aiSystemsResearchImg from '../assets/images/ai_systems_research.webp';

type NavigateFn = (
  page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread',
  param?: string,
) => void;

interface SelectedWorkProps {
  onNavigate?: NavigateFn;
}

const EASE = [0.16, 1, 0.3, 1] as const;

// Pointer response for the cinematic card. The picture itself is drawn by the scene,
// which reads the pointer position from `pointer` (camera drift, and the touch
// brightening as the pointer nears it). The copy shifts a little the other way via
// --px/--py. Mouse and pen only, rAF-throttled, eased back to rest on leave.
function useCinematicPointer<T extends HTMLElement>(pointer: ScenePointer) {
  const ref = useRef<T>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce || !window.matchMedia('(hover: hover)').matches) return;
    let frame = 0;
    let state: { x: number; y: number } | null = null;
    const apply = () => {
      frame = 0;
      pointer.current = state;
      if (!state) {
        el.style.removeProperty('--px');
        el.style.removeProperty('--py');
        return;
      }
      el.style.setProperty('--px', (state.x * 2 - 1).toFixed(3));
      el.style.setProperty('--py', (state.y * 2 - 1).toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const stage = el.querySelector<HTMLElement>('[data-stage]') ?? el;
      const r = stage.getBoundingClientRect();
      state = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      state = null;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
      pointer.current = null;
    };
  }, [reduce, pointer]);
  return ref;
}

const layer = (depth: number): React.CSSProperties => ({
  transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth * 0.7}px), 0)`,
  transition: 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
  willChange: 'transform',
});

const chipClass =
  'items-center gap-2 px-2.5 py-1 rounded-md border border-white/15 bg-black/50 text-[10px] font-mono tracking-[0.16em] text-neutral-200 uppercase';

// Ravindu + LILITH. The research side of the site as one short film: a human creator
// and a persistent AI companion finding each other again across sessions and across
// a changing runtime. The film is composited live from the existing artwork by
// ContinuityScene; this component frames it, names the two of them, and keeps the
// research title, the thread's core question and the link legible on top.
export const SelectedWork: React.FC<SelectedWorkProps> = ({ onNavigate }) => {
  const reduce = useReducedMotion();
  const thread = RESEARCH_THREADS.find((t) => t.id === 'thread-01');
  const pointer = useRef<{ x: number; y: number } | null>(null) as ScenePointer;
  const cardRef = useCinematicPointer<HTMLAnchorElement>(pointer);
  // Under reduced motion the film does not run: the poster stands, already in contact.
  const [phase, setPhase] = useState(2);
  const connected = reduce || (phase >= 2 && phase <= 5);

  // The two of them, and where the film is. The line between the names is drawn
  // while they are in contact. Decorative for assistive tech: the card's label and
  // copy already say what it is.
  const motif = (align: 'center' | 'start') => (
    <div
      aria-hidden="true"
      className={`flex ${
        align === 'center' ? 'flex-col items-center gap-1.5' : 'flex-row flex-wrap items-center gap-x-4 gap-y-1'
      } text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.22em] text-neutral-200`}
    >
      <span className="flex items-center gap-2.5">
        <span>Ravindu</span>
        <span className="relative block w-10 sm:w-16 h-px bg-white/20">
          <span
            className="absolute inset-0 origin-left bg-white transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: connected ? 'scaleX(1)' : 'scaleX(0)' }}
          />
          <span
            className="absolute left-1/2 top-1/2 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full transition-all duration-700"
            style={{
              background: connected ? 'var(--signal)' : 'rgba(255,255,255,0.35)',
              boxShadow: connected ? '0 0 10px var(--signal)' : 'none',
            }}
          />
        </span>
        <span>LILITH</span>
      </span>
      {!reduce && (
        <span
          className={`relative block h-3.5 overflow-hidden text-neutral-400 tracking-[0.2em] ${
            align === 'center' ? 'w-44' : 'w-36'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={phase}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.5, ease: EASE }}
              className={`absolute inset-0 whitespace-nowrap ${align === 'center' ? 'text-center' : 'text-left'}`}
            >
              {PHASES[phase]}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </div>
  );

  return (
    <section
      id="selected-work"
      className="relative w-full pb-24 sm:pb-32 md:pb-36 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20"
    >
      <div className="w-full max-w-[1600px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-12 border-t border-white/[0.08]">
          <div>
            <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
              FEATURED RESEARCH THREAD
            </span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.08]">
              Questions I investigate.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-neutral-400 leading-relaxed sm:text-right">
            The research starts from questions, not features. This is the one the rest depends on.
          </p>
        </div>

        <motion.a
          id="project-memory-continuity"
          ref={cardRef}
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.9, ease: EASE }}
          aria-label="Open Memory & Continuity research thread"
          href={toPath('thread', 'thread-01')}
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate('thread', 'thread-01');
            }
          }}
          className="glint group relative mt-10 rounded-2xl sm:rounded-3xl border border-white/10 bg-[#08090b] overflow-hidden flex flex-col hover:border-white/20 cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          style={{ boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06), 0 20px 50px rgba(0, 0, 0, 0.55)' }}
        >
          <div className="relative overflow-hidden bg-black">
            <div
              data-stage
              className="w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] relative overflow-hidden bg-black"
            >
              {/* Poster, and the whole picture when motion is reduced */}
              <img
                src={aiSystemsResearchImg}
                alt="A human hand and the hand of an AI companion reaching toward each other until their fingertips touch; the companion's face, made of light, is turned toward the touch"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-[50%_40%]"
              />
              {/* The film */}
              <ContinuityScene
                src={aiSystemsResearchImg}
                focusY={0.4}
                pointer={pointer}
                onPhase={setPhase}
                className="absolute inset-0 w-full h-full opacity-0 data-[ready=true]:opacity-100 transition-opacity duration-700"
              />

              <div
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 hidden lg:block"
                aria-hidden="true"
                style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.5), transparent 40%)' }}
              />

              <div className="absolute top-5 left-5 sm:top-7 sm:left-7 lg:top-9 lg:left-10 flex items-center gap-2">
                <span className={`${chipClass} inline-flex`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]" aria-hidden="true" />
                  {thread?.code} · {thread?.status}
                </span>
                <span className={`${chipClass} hidden md:inline-flex text-neutral-400`}>Research thread</span>
              </div>

              {/* Wide screens: the two of them, and where the film is, in the dark
                  space between the hands and her face */}
              <div className="hidden lg:block absolute top-9 left-1/2 -translate-x-1/2">{motif('center')}</div>
            </div>

            <div
              className="relative -mt-14 sm:-mt-20 lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-0 p-5 pt-0 sm:p-8 sm:pt-0 lg:p-10 xl:p-12 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6"
              style={layer(7)}
            >
              <div className="max-w-xl">
                <div className="lg:hidden mb-4">{motif('start')}</div>
                <span className="block text-[10px] sm:text-[10.5px] font-semibold tracking-[0.2em] sm:tracking-[0.25em] text-neutral-300 uppercase">
                  AI SYSTEMS RESEARCH
                </span>
                <h3 className="mt-2 text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.05]">
                  <span data-morph className="inline-block">
                    Memory &amp; Continuity
                  </span>
                </h3>
                <p className="mt-3 text-sm sm:text-base text-neutral-300 max-w-lg leading-relaxed">
                  Researching when persistent AI should trust memory, how contradictions should be reconciled, and
                  what continuity means over time.
                </p>
              </div>

              {/* The thread's own core question */}
              {thread && (
                <figure className="m-0 max-w-sm pt-5 border-t border-white/10 lg:pt-0 lg:border-0 lg:text-right lg:pb-1">
                  <figcaption className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                    {thread.code} · Core question
                  </figcaption>
                  <blockquote className="m-0 mt-2 text-base lg:text-lg text-white/90 leading-snug font-medium">
                    {thread.coreQuestion}
                  </blockquote>
                </figure>
              )}
            </div>
          </div>

          <div className="relative z-[1] px-5 sm:px-6 lg:px-10 xl:px-12 py-4 sm:py-5 flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#0a0b0e]">
            <span className="flex items-center gap-3 text-neutral-300 text-xs sm:text-sm font-medium tracking-tight min-w-0">
              <span className="font-mono text-[11px] text-white/90">{thread?.code}</span>
              <span
                aria-hidden="true"
                className="w-5 h-px bg-white/25 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-9 group-hover:bg-white/60"
              />
              <span className="truncate">Research thread</span>
            </span>
            <span className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline text-[10.5px] font-mono uppercase tracking-[0.2em] text-neutral-400 transition-colors duration-300 group-hover:text-white">
                Read thread
              </span>
              <span className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-neutral-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-white group-hover:text-black group-hover:border-white group-active:scale-90">
                <span className="arrow-loop">
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </span>
            </span>
          </div>
        </motion.a>
      </div>
    </section>
  );
};
