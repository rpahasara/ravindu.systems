import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { toPath } from '../lib/routes';
import { RESEARCH_THREADS, WORK_CASE_STUDIES } from '../data/siteData';

import aiSystemsResearchImg from '../assets/images/ai_systems_research.webp';
import cloudPlatformImg from '../assets/images/cloud_platform_engineering.webp';

type NavigateFn = (
  page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread',
  param?: string,
) => void;

interface SelectedWorkProps {
  onNavigate?: NavigateFn;
}

const EASE = [0.16, 1, 0.3, 1] as const;

// Pointer depth: writes --px/--py (-1…1) on the card so its layers can drift by
// different amounts. Mouse only, rAF-throttled, released on leave.
function useDepth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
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
  return ref;
}

// A layer that drifts with the pointer. `depth` is the travel in px at the card edge;
// negative values move against the pointer (reads as "further away").
const layer = (depth: number, scale = 1): React.CSSProperties => ({
  transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth * 0.7}px), 0) scale(${scale})`,
  transition: 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
  willChange: 'transform',
});

/* ── Reconciliation loop ───────────────────────────────────────────────────────
   The Cloud Platform card is a working diagram, not a picture of one. It draws the
   control loop of the SYS-01 reference architecture from the same data the Work page
   uses: desired state flows in, the control plane walks its four stages, telemetry
   flows out. Nothing here is a metric or a claim; it is the published design. */
const VB_W = 800;
const VB_H = 380;
const CX = 400;
const CY = 190;
const RX = 318;
const RY = 132;
const NODE_ANGLES = [208, 332, 28, 152]; // clockwise from upper-left
const NODES = NODE_ANGLES.map((deg) => {
  const t = (deg * Math.PI) / 180;
  return { x: CX + RX * Math.cos(t), y: CY + RY * Math.sin(t) };
});
const ARCS = NODES.map((n, i) => {
  const next = NODES[(i + 1) % NODES.length];
  return `M ${n.x.toFixed(1)} ${n.y.toFixed(1)} A ${RX} ${RY} 0 0 1 ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
});
const STAGE_MS = 2600;

const LOOP_CSS = `
  .rl *{vector-effect:non-scaling-stroke}
  .rl .rl-arc{vector-effect:none;stroke-dasharray:100;stroke-dashoffset:100}
  .rl-arc[data-on='true']{animation:rl-draw ${STAGE_MS}ms cubic-bezier(.45,0,.2,1) forwards}
  .rl-arc[data-static='true']{stroke-dashoffset:0}
  @keyframes rl-draw{to{stroke-dashoffset:0}}
  .rl-spin{transform-origin:${CX}px ${CY}px;animation:rl-spin 60s linear infinite}
  @keyframes rl-spin{to{transform:rotate(360deg)}}
  .rl-flow{stroke-dasharray:3 9;animation:dash-flow 1.4s linear infinite}
  .rl-paused .rl-spin,.rl-paused .rl-flow{animation-play-state:paused}
  .rl-node{transform-box:fill-box;transform-origin:center;transition:transform .7s cubic-bezier(.16,1,.3,1),opacity .5s ease,stroke .5s ease,fill .5s ease}
  @media (prefers-reduced-motion:reduce){.rl-spin,.rl-flow{animation:none}}
`;

const ReconciliationLoop: React.FC<{ active: number; running: boolean }> = ({ active, running }) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${VB_W} ${VB_H}`}
    preserveAspectRatio="xMidYMid meet"
    className="absolute inset-0 w-full h-full overflow-visible"
    fill="none"
  >
    <style>{LOOP_CSS}</style>
    <g className={`rl ${running ? '' : 'rl-paused'}`}>
      {/* Desired state flows in from the left, telemetry leaves on the right */}
      <path
        d={`M -400 ${NODES[0].y.toFixed(1)} H ${(NODES[0].x - 14).toFixed(1)}`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1"
        className="rl-flow"
      />
      <path
        d={`M ${(NODES[2].x + 14).toFixed(1)} ${NODES[2].y.toFixed(1)} H 1200`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1"
        className="rl-flow"
      />

      {/* Gauge ticks, then the loop itself */}
      <ellipse
        cx={CX}
        cy={CY}
        rx={RX + 16}
        ry={RY + 12}
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="5"
        strokeDasharray="1 11"
        className="rl-spin"
      />
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} stroke="rgba(255,255,255,0.32)" strokeWidth="1" />

      {/* Signal: the active quarter draws itself from one stage to the next */}
      {ARCS.map((d, i) => (
        <path
          key={`${i}-${active === i ? 'on' : 'off'}`}
          d={d}
          pathLength={100}
          className="rl-arc"
          data-on={running && active === i}
          data-static={!running && active === i}
          stroke={active === i ? '#ffffff' : 'transparent'}
          strokeWidth="3"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.6))' }}
        />
      ))}

      {/* Stage nodes */}
      {NODES.map((n, i) => {
        const on = active === i;
        return (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r="20" fill="rgba(0,0,0,0.6)" />
            <circle
              cx={n.x}
              cy={n.y}
              r="13"
              className="rl-node"
              stroke={on ? 'var(--signal)' : 'rgba(255,255,255,0.35)'}
              strokeWidth="1"
              style={{ transform: on ? 'scale(1.45)' : 'scale(1)', opacity: on ? 1 : 0.8 }}
            />
            <circle
              cx={n.x}
              cy={n.y}
              r="4"
              className="rl-node"
              fill={on ? 'var(--signal)' : 'rgba(255,255,255,0.8)'}
            />
          </g>
        );
      })}
    </g>
  </svg>
);

/* Shared card frame pieces, so the two cards read as one diptych */
const cardClass =
  'glint group relative rounded-2xl sm:rounded-3xl border border-white/10 bg-[#08090b] overflow-hidden flex flex-col hover:border-white/20 cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';
const cardShadow = {
  boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06), 0 20px 50px rgba(0, 0, 0, 0.55)',
};
const chipClass =
  'items-center gap-2 px-2.5 py-1 rounded-md border border-white/15 bg-black/50 text-[10px] font-mono tracking-[0.16em] text-neutral-200 uppercase';
const copyPad = 'p-5 sm:p-8 lg:p-7 xl:p-10';
const titleClass =
  'mt-2 text-2xl sm:text-3xl lg:text-2xl xl:text-[2.1rem] font-bold tracking-tight text-white leading-[1.08]';
const bodyClass = 'mt-2.5 text-xs sm:text-sm xl:text-base text-neutral-300 max-w-lg leading-relaxed';
const eyebrowClass =
  'block text-[10px] sm:text-[10.5px] font-semibold tracking-[0.16em] sm:tracking-[0.25em] text-neutral-300 uppercase';

const CardFooter: React.FC<{ index: string; label: string; action: string }> = ({
  index,
  label,
  action,
}) => (
  <div className="relative z-[1] px-5 sm:px-6 lg:px-7 py-4 sm:py-5 flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#0a0b0e]">
    <span className="flex items-center gap-3 text-neutral-300 text-xs sm:text-sm font-medium tracking-tight min-w-0">
      <span className="font-mono text-[11px] text-white/90">{index}</span>
      <span
        aria-hidden="true"
        className="w-5 h-px bg-white/25 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-9 group-hover:bg-white/60"
      />
      <span className="truncate">{label}</span>
    </span>
    <span className="flex items-center gap-3 shrink-0">
      <span className="hidden sm:inline text-[10.5px] font-mono uppercase tracking-[0.2em] text-neutral-400 transition-colors duration-300 group-hover:text-white">
        {action}
      </span>
      <span className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-neutral-300 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-white group-hover:text-black group-hover:border-white group-active:scale-90">
        <span className="arrow-loop">
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </span>
    </span>
  </div>
);

export const SelectedWork: React.FC<SelectedWorkProps> = ({ onNavigate }) => {
  const reduce = useReducedMotion();
  const thread = RESEARCH_THREADS.find((t) => t.id === 'thread-01');
  const study = WORK_CASE_STUDIES.find((s) => s.id === 'case-cloud-platform');
  const stages = study?.blueprint.stages ?? [];

  const researchRef = useDepth<HTMLAnchorElement>();
  const platformRef = useDepth<HTMLAnchorElement>();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: '-10% 0px -10% 0px' });
  const running = inView && !reduce;

  // The loop advances one stage at a time while the card is on screen.
  const [active, setActive] = useState(1);
  useEffect(() => {
    if (!running || stages.length === 0) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % stages.length), STAGE_MS);
    return () => window.clearInterval(id);
  }, [running, stages.length]);

  // Navigation cards are real links: a click is intercepted for reload-free SPA
  // navigation, while keyboard (Enter), "open in new tab" and screen-reader link
  // semantics all work natively.
  const linkTo = (page: Parameters<NavigateFn>[0], param?: string) => ({
    href: toPath(page, param),
    onClick: (e: React.MouseEvent) => {
      if (onNavigate) {
        e.preventDefault();
        onNavigate(page, param);
      }
    },
  });

  const reveal = (delay: number) => ({
    initial: { opacity: 0, y: 36 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  return (
    <section
      id="selected-work"
      className="relative w-full py-24 sm:py-32 md:py-36 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20"
    >
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Section Header */}
        <div className="text-center flex flex-col items-center">
          <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
            SELECTED RESEARCH & WORK
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.04] max-w-xl text-center">
            Questions I investigate.
            <br />
            Systems I build.
          </h2>
        </div>

        {/* Diptych: a question on the left, a system on the right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 xl:gap-10 mt-16 sm:mt-20">
          {/* 01 — Research: Memory & Continuity */}
          <motion.a
            id="project-memory-continuity"
            ref={researchRef}
            {...reveal(0)}
            aria-label="Open Memory & Continuity research thread"
            {...linkTo('thread', 'thread-01')}
            className={cardClass}
            style={cardShadow}
          >
            <div className="w-full aspect-[4/5] sm:aspect-[4/3] relative overflow-hidden bg-black">
              <div className="absolute inset-0" style={layer(-14, 1.07)}>
                <img
                  src={aiSystemsResearchImg}
                  alt="Human hand and a glowing robotic hand reaching toward each other beside an ethereal feminine AI figure"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-[filter] duration-700 group-hover:brightness-110"
                />
                {/* The point of contact breathes: memory meeting the present */}
                <span
                  aria-hidden="true"
                  className="absolute left-[20.8%] sm:left-[32.5%] top-[39.6%] w-24 h-24 -ml-12 -mt-12 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 30%, transparent 65%)',
                    animation: reduce ? undefined : 'signal-breathe 4.5s ease-in-out infinite',
                    mixBlendMode: 'screen',
                  }}
                />
              </div>

              <div
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent"
                aria-hidden="true"
              />

              <div className="absolute top-5 left-5 sm:top-7 sm:left-7 lg:top-8 lg:left-8 flex items-center gap-2">
                <span className={`${chipClass} inline-flex`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]" aria-hidden="true" />
                  {thread?.code} · {thread?.status}
                </span>
                <span className={`${chipClass} hidden sm:inline-flex text-neutral-400`}>Question</span>
              </div>

              <div className={`absolute inset-x-0 bottom-0 ${copyPad}`} style={layer(6)}>
                <span className={eyebrowClass}>AI SYSTEMS RESEARCH</span>
                <h3 className={titleClass}>
                  <span data-morph>Memory &amp; Continuity</span>
                </h3>
                <p className={bodyClass}>
                  Researching when persistent AI should trust memory, how contradictions should be
                  reconciled, and what continuity means over time.
                </p>
              </div>
            </div>
            <CardFooter index="01" label="Research thread" action="Read thread" />
          </motion.a>

          {/* 02 — Engineering: Cloud Platform */}
          <motion.a
            id="project-cloud-platform"
            ref={platformRef}
            {...reveal(0.12)}
            aria-label="Open Cloud & Platform Engineering work"
            {...linkTo('work')}
            className={cardClass}
            style={cardShadow}
          >
            <div
              ref={stageRef}
              className="w-full aspect-[4/5] sm:aspect-[4/3] relative overflow-hidden bg-black"
            >
              {/* Far layer: the machine room, held back so the diagram leads */}
              <div className="absolute inset-0" style={layer(-12, 1.08)}>
                <img
                  src={cloudPlatformImg}
                  alt="Glowing digital cloud and data cubes above server racks in a dark data center"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[50%_40%] brightness-[0.36] contrast-[1.1] saturate-[0.5] transition-[filter] duration-700 group-hover:brightness-[0.5]"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.97) 0%, rgba(0,0,0,0.7) 28%, rgba(0,0,0,0) 56%)',
                }}
              />

              <div className="absolute top-5 left-5 sm:top-7 sm:left-7 lg:top-8 lg:left-8 flex items-center gap-2 z-[2]">
                <span className={`${chipClass} inline-flex`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]" aria-hidden="true" />
                  {study?.code}
                  <span className="hidden sm:inline">· {study?.typeBadge.toLowerCase()}</span>
                </span>
                <span className={`${chipClass} hidden sm:inline-flex text-neutral-400`}>System</span>
              </div>

              {/* Near layer: the live control loop, with the current stage read out at
                  its centre like the face of a gauge. Its lower edge sinks into the
                  darkness behind the copy. */}
              <div
                className="absolute inset-x-[5%] top-[19%] sm:top-[13%] aspect-[800/380]"
                style={layer(10)}
                aria-hidden="true"
              >
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[64%] h-[80%] rounded-[50%]"
                  style={{
                    background:
                      'radial-gradient(closest-side, rgba(0,0,0,0.8), rgba(0,0,0,0.45) 62%, transparent)',
                  }}
                />
                <ReconciliationLoop active={active} running={running} />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <div className="hidden sm:block text-[10px] font-mono tracking-[0.22em] text-neutral-400 uppercase">
                    {study?.blueprint.control}
                  </div>
                  <div className="relative w-full h-[2.7rem] sm:h-[3.5rem] mt-1 sm:mt-1.5 overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={active}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="absolute inset-0 flex flex-col items-center"
                      >
                        <div className="text-lg sm:text-2xl font-semibold text-white leading-tight tracking-tight">
                          <span className="font-mono text-[10px] sm:text-xs text-[var(--signal)] align-middle mr-2">
                            0{active + 1}
                          </span>
                          {stages[active]?.title}
                        </div>
                        <div className="mt-0.5 text-[10px] sm:text-xs font-mono text-neutral-300">
                          {stages[active]?.meta}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div className="mt-1.5 sm:mt-2 flex justify-center gap-1">
                    {stages.map((st, i) => (
                      <span
                        key={st.title}
                        className={`h-[2px] rounded-full transition-all duration-500 ${
                          i === active ? 'w-6 bg-[var(--signal)]' : 'w-2.5 bg-white/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div
                className={`absolute inset-x-0 bottom-0 ${copyPad} !pt-10 bg-gradient-to-t from-black via-black/85 to-transparent`}
              >
                <span className={eyebrowClass}>INFRASTRUCTURE · DEVSECOPS · RELIABILITY</span>
                <h3 className={titleClass}>Cloud Platform Engineering</h3>
                <p className={bodyClass}>
                  Exploring infrastructure, delivery, security, reliability, observability, and
                  evidence-driven deployment practices.
                </p>
              </div>
            </div>
            <CardFooter index="02" label="Engineering work" action="View systems" />
          </motion.a>
        </div>
      </div>
    </section>
  );
};
