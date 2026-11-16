import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

export interface InstrumentStep {
  /** Short state name shown in the stepper and readout. */
  title: string;
  /** Mono annotation: the mechanism or tool for this state. */
  meta: string;
  /** One plain sentence saying what happens in this state. */
  note: string;
}

export interface StageProps {
  active: number;
  /** False while off-screen or under reduced motion: continuous motion is paused. */
  running: boolean;
}

interface InstrumentCardProps {
  id: string;
  index: string;
  discipline: string;
  /** What kind of artifact the diagram is (never a claim of delivered work). */
  kind: string;
  title: string;
  description: string;
  linkLabel: string;
  href: string;
  onOpen: (e: React.MouseEvent) => void;
  steps: InstrumentStep[];
  /** Position in the row; the conductor advances one instrument per beat. */
  slot: number;
  slots: number;
  /** Increments on every conductor beat. */
  beat: number;
  /** Step shown first when the sequence plays. */
  initialStep?: number;
  /** Step shown, and left standing, when nothing animates (reduced motion). */
  restStep?: number;
  Stage: React.ComponentType<StageProps>;
  /** Small note under the copy: scope and privacy of what is shown. */
  footnote?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const HOLD_MS = 12000;

// Shared frame for the three homepage instruments. Each one is a small working
// diagram with the same anatomy: a stage, a readout of the current state, and a
// stepper that is both the legend and the control. The stage itself is a button
// (advance one step), the stepper selects a step directly, and the title row is the
// link to the full page. Autoplay is driven by a shared conductor so the row moves
// as one system, pauses while a reader is interacting, and never runs under reduced
// motion (the diagram then rests on one state and is stepped by hand).
export const InstrumentCard: React.FC<InstrumentCardProps> = ({
  id,
  index,
  discipline,
  kind,
  title,
  description,
  linkLabel,
  href,
  onOpen,
  steps,
  slot,
  slots,
  beat,
  initialStep = 0,
  restStep,
  Stage,
  footnote,
}) => {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const inView = useInView(rootRef, { margin: '-12% 0px -12% 0px' });
  const [active, setActive] = useState(() => (reduce && restStep !== undefined ? restStep : initialStep));
  const heldUntil = useRef(0);
  const engaged = useRef(false);
  const running = inView && !reduce;

  // Conductor: this instrument advances only on its own beat.
  useEffect(() => {
    if (!running || beat === 0 || beat % slots !== slot) return;
    if (engaged.current || Date.now() < heldUntil.current) return;
    setActive((a) => (a + 1) % steps.length);
  }, [beat, running, slot, slots, steps.length]);

  // Pointer depth: the stage's far layer shifts a little against the pointer. Mouse
  // and pen only, rAF-throttled, released on leave, and never under reduced motion.
  const stageRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || reduce || !window.matchMedia('(hover: hover)').matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty('--px', x.toFixed(3));
      el.style.setProperty('--py', y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width) * 2 - 1;
      y = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduce]);

  const select = (i: number) => {
    heldUntil.current = Date.now() + HOLD_MS;
    setActive(((i % steps.length) + steps.length) % steps.length);
  };

  const step = steps[active];
  const next = steps[(active + 1) % steps.length];

  return (
    <motion.article
      ref={rootRef}
      id={id}
      aria-labelledby={`${id}-title`}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: slot * 0.1, ease: EASE }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') engaged.current = true;
      }}
      onPointerLeave={() => {
        engaged.current = false;
      }}
      onFocus={() => {
        engaged.current = true;
      }}
      onBlur={() => {
        engaged.current = false;
      }}
      className="glint group/card relative h-full rounded-2xl sm:rounded-3xl border border-white/10 bg-[#08090b] hover:border-white/20 overflow-hidden grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:grid-cols-1 xl:grid-rows-[auto_auto_auto_1fr_auto]"
      style={{ boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.06), 0 20px 50px rgba(0,0,0,0.55)' }}
    >
      {/* Header: index, discipline, what kind of diagram this is */}
      <div className="md:col-start-2 md:row-start-1 xl:col-start-1 flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-mono font-medium text-white/90 tracking-wider">{index}</span>
          <span className="text-[11px] font-mono text-neutral-500" aria-hidden="true">
            //
          </span>
          <span className="text-[10.5px] font-mono font-medium tracking-widest text-neutral-300 uppercase truncate">
            {discipline}
          </span>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-white/10 bg-white/[0.03] text-[9px] font-mono tracking-[0.14em] text-neutral-400 uppercase">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]"
            style={{ animation: running ? 'signal-breathe 3.2s ease-in-out infinite' : undefined }}
          />
          {kind}
        </span>
      </div>

      {/* Stage: the diagram. Pressing it advances one step. */}
      <button
        ref={stageRef}
        type="button"
        onClick={() => select(active + 1)}
        aria-label={`${title} diagram, step ${active + 1} of ${steps.length}: ${step.title}. Show next step: ${next.title}.`}
        className="group/stage md:col-start-1 md:row-start-1 md:row-span-4 xl:row-start-2 xl:row-span-1 relative block w-full aspect-[5/4] sm:aspect-[16/10] md:aspect-auto md:min-h-[22rem] xl:min-h-0 xl:aspect-[5/4] overflow-hidden bg-black border-y md:border-y-0 md:border-r xl:border-r-0 xl:border-y border-white/[0.07] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
      >
        <Stage active={active} running={running} />
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/60 border border-white/10 text-[9px] font-mono uppercase tracking-[0.16em] text-neutral-400 opacity-0 translate-y-1 transition-all duration-300 group-hover/stage:opacity-100 group-hover/stage:translate-y-0 group-focus-visible/stage:opacity-100 group-focus-visible/stage:translate-y-0"
        >
          Next: {next.title}
        </span>
      </button>

      {/* Readout + stepper */}
      <div className="md:col-start-2 md:row-start-3 xl:col-start-1 xl:row-start-3 px-5 sm:px-6 pt-4">
        <div className="relative h-[4.6rem] overflow-hidden" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="absolute inset-0"
            >
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-mono text-[10px] text-[var(--signal)]">0{active + 1}</span>
                <span className="text-[15px] font-semibold text-white tracking-tight shrink-0">{step.title}</span>
                <span className="font-mono text-[10px] text-neutral-400 truncate">{step.meta}</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-snug text-neutral-300">{step.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          role="group"
          aria-label={`${title}: steps`}
          className="mt-1 grid gap-0.5 min-[360px]:gap-1"
          style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
        >
          {steps.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.title}
                type="button"
                onClick={() => select(i)}
                aria-pressed={on}
                aria-label={`Step ${i + 1}: ${s.title}. ${s.note}`}
                className="group/step relative flex flex-col items-start justify-start min-h-11 min-w-11 pt-2.5 pb-2 text-left cursor-pointer rounded-sm touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span aria-hidden="true" className="absolute top-0 inset-x-0 h-[2px] rounded-full bg-white/12 overflow-hidden">
                  <span
                    className={`absolute inset-0 origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      on ? 'scale-x-100 bg-[var(--signal)]' : 'scale-x-0 bg-white/60 group-hover/step:scale-x-100'
                    }`}
                  />
                </span>
                <span
                  className={`block max-w-full text-[9.5px] min-[360px]:text-[10.5px] leading-tight truncate transition-colors duration-300 ${
                    on ? 'text-white font-medium' : 'text-neutral-500 group-hover/step:text-neutral-200'
                  }`}
                >
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* The whole sequence, for assistive tech and for when nothing animates */}
        <ol className="sr-only">
          {steps.map((s) => (
            <li key={s.title}>
              {s.title} ({s.meta}): {s.note}
            </li>
          ))}
        </ol>
      </div>

      {/* Copy */}
      <div className="md:col-start-2 md:row-start-2 xl:col-start-1 xl:row-start-4 px-5 sm:px-6 pt-1 md:pt-0 xl:pt-5 mt-3 md:mt-0 xl:mt-0">
        <h3 id={`${id}-title`} className="text-xl sm:text-[1.4rem] font-semibold text-white tracking-tight leading-snug">
          {title}
        </h3>
        <p className="mt-2 text-[13.5px] text-neutral-400 leading-relaxed">{description}</p>
        {footnote && <p className="mt-2.5 text-[11px] font-mono text-neutral-500 leading-relaxed">{footnote}</p>}
      </div>

      {/* The link to the full page */}
      <div className="md:col-start-2 md:row-start-4 xl:col-start-1 xl:row-start-5 px-5 sm:px-6 pb-5 sm:pb-6 pt-5 self-end w-full">
        <a
          href={href}
          onClick={onOpen}
          className="group flex items-center justify-between gap-4 pt-4 border-t border-white/[0.08] no-underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <span className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-neutral-400 transition-colors duration-300 group-hover:text-white">
            {linkLabel}
          </span>
          <span className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-neutral-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-white group-hover:text-black group-hover:border-white group-active:scale-90">
            <span className="arrow-loop">
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </span>
        </a>
      </div>
    </motion.article>
  );
};
