import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Activity,
  Terminal,
} from 'lucide-react';
import {
  RESEARCH_AREAS,
  RESEARCH_THREADS,
  OPEN_QUESTIONS,
  RESEARCH_LABS,
  ESSAYS,
} from '../data/siteData';
import { LivingResearchMap } from '../components/LivingResearchMap';
import { InvestigationLens } from '../components/InvestigationLens';
import { toPath } from '../lib/routes';

interface ResearchPageProps {
  onNavigateThread: (threadId: string) => void;
  onNavigateEssay: (essayId: string) => void;
  onContactClick: () => void;
}

// Shared tier definitions for the "Tiered Memory & Filter Architecture" schematic, 
// used by both the approved desktop 3-column layout and the responsive mobile version.
const MEMORY_TIERS = [
  { label: 'TIER 1 (RAM)', title: 'Working Token Cache', meta: 'Rolling Session Context', accent: false },
  { label: 'TIER 2 (VECTOR + GRAPH)', title: 'Episodic Index', meta: 'Temporal Decay Dynamics', accent: true },
  { label: 'TIER 3 (COLD LEDGER)', title: 'Signed Event Ledger', meta: 'Cryptographic Provenance', accent: false },
] as const;

export const ResearchPage: React.FC<ResearchPageProps> = ({
  onNavigateThread,
  onNavigateEssay,
  onContactClick,
}) => {
  const [openQuestionId, setOpenQuestionId] = useState<string | null>('q-01');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | 'core' | 'exploratory'>('all');

  // Touch / coarse-pointer devices: hover magnification and its instructions are
  // desktop-only, so suppress them on such devices.
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const filteredAreas = RESEARCH_AREAS.filter((area) =>
    activeCategoryFilter === 'all' ? true : area.category === activeCategoryFilter
  );

  return (
    <div className="w-full bg-black text-white selection:bg-white selection:text-black">
      {/* 1. Research Hero */}
      <section className="relative w-full pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-12 sm:pb-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          {/* Lab Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-mono text-neutral-300 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>INDEPENDENT AI SYSTEMS R&D</span>
            <span className="text-neutral-600">|</span>
            <span className="text-neutral-400">PERSISTENCE & GOVERNANCE</span>
          </motion.div>

          <h1
            data-vt-title
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] max-w-4xl"
          >
            <span className="line-mask">
              <span style={{ '--d': '120ms' } as React.CSSProperties}>
            Researching persistent intelligence.
              </span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg md:text-xl text-neutral-300 font-normal leading-relaxed max-w-2xl"
          >
            Independent R&D into memory, identity, governance, verification, relationship, affect, and embodiment in persistent AI systems.
          </motion.p>

          {/* Core Postulates Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 pt-8 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs font-mono text-neutral-400"
          >
            <div>
              <div className="text-neutral-500">PRIMARY FOCUS</div>
              <div className="text-white font-medium mt-1">Cognitive Continuity</div>
            </div>
            <div>
              <div className="text-neutral-500">GOVERNANCE PARADIGM</div>
              <div className="text-white font-medium mt-1">Deterministic Kernel</div>
            </div>
            <div>
              <div className="text-neutral-500">VERIFICATION</div>
              <div className="text-white font-medium mt-1">Observer Delta Proof</div>
            </div>
            <div>
              <div className="text-neutral-500">MODEL INTEGRATION</div>
              <div className="text-white font-medium mt-1">Substrate Agnostic</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Living Research Map */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
                01 // TOPOLOGY
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
                Living Research Map
              </h2>
              <p className="mt-2 text-sm text-neutral-300 max-w-xl">
                The continuous topology of stateful intelligence: Continuity at the center, surrounded by memory, governance, verification, and grounded boundary layers.
              </p>
            </div>
            <span className="text-xs font-mono text-neutral-400">
              INSPECT NODES FOR RESEARCH INVARIANTS
            </span>
          </div>

          <LivingResearchMap onSelectArea={(areaId) => onNavigateThread(areaId)} />
        </div>
      </section>

      {/* 3. Active & Exploratory Areas (Editorial Rows - Open Layout on Black Canvas) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
                02 // RESEARCH DOMAINS
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
                Active & Exploratory Areas
              </h2>
              <p className="mt-2 text-sm text-neutral-300 max-w-xl">
                Three core tracks actively prototyped, and four exploratory disciplines investigating long-horizon agent coherence.
              </p>
            </div>

            {/* Filter tabs */}
            <div className="flex items-center gap-2 p-1 rounded-xl border border-white/10 bg-[#0c0c0f]">
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeCategoryFilter === 'all'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                All ({RESEARCH_AREAS.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('core')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeCategoryFilter === 'core'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Core (3)
              </button>
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('exploratory')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeCategoryFilter === 'exploratory'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Exploratory (4)
              </button>
            </div>
          </div>

          {/* Editorial Rows with generous negative space */}
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {filteredAreas.map((area) => (
              <div
                key={area.id}
                className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start group hover:bg-white/[0.01] transition-colors"
              >
                {/* Left: Index & Status */}
                <div className="lg:col-span-3 flex lg:flex-col items-start justify-between lg:justify-start gap-2">
                  <span className="text-xs font-mono text-neutral-400">
                    AREA // {area.index}
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                        area.category === 'core'
                          ? 'border-white/20 bg-white/[0.06] text-white font-medium'
                          : 'border-white/10 bg-white/[0.02] text-neutral-400'
                      }`}
                    >
                      {area.status}
                    </span>
                  </div>
                </div>

                {/* Center: Title & Editorial Description */}
                <div className="lg:col-span-5">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:text-neutral-200 transition-colors">
                    {area.title}
                  </h3>
                  <p className="mt-1 text-xs font-mono text-neutral-400">
                    {area.tagline}
                  </p>
                  <p className="mt-3 text-sm text-neutral-300 leading-relaxed font-normal">
                    {area.description}
                  </p>
                </div>

                {/* Right: Key Invariant Contract & Question */}
                <div className="lg:col-span-4 flex flex-col justify-between h-full space-y-4">
                  <div className="p-4 rounded-xl border border-white/[0.08] bg-[#0c0c0f]">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block mb-1">
                      Invariant Contract:
                    </span>
                    <p className="text-xs font-mono text-neutral-200 leading-relaxed">
                      {area.invariantPrinciple}
                    </p>
                  </div>

                  <div className="text-xs font-mono text-neutral-400 flex items-start gap-2">
                    <span className="text-neutral-600">Q:</span>
                    <span className="italic text-neutral-300">"{area.coreQuestion}"</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Active Research Threads (Editorial Row Format) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-8">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              03 // ACTIVE INQUIRIES
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Active Research Threads
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-xl">
              Concrete architectural investigations into memory decay, action governance, and substrate-agnostic state continuity.
            </p>
          </div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {RESEARCH_THREADS.map((thread) => (
              <div
                key={thread.id}
                className="py-7 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:bg-white/[0.01] transition-colors group"
              >
                {/* Code & status */}
                <div className="lg:col-span-3 flex lg:flex-col items-start justify-between lg:justify-start gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-medium text-white px-2 py-0.5 rounded border border-white/15 bg-white/[0.04]">
                      {thread.code}
                    </span>
                    <span className="text-xs font-mono text-neutral-300 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {thread.status}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-neutral-400 lg:mt-1.5">
                    {thread.dateUpdated}
                  </span>
                </div>

                {/* Question & Short Description */}
                <div className="lg:col-span-6">
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-neutral-200 transition-colors">
                    <span data-morph className="inline-block">{thread.title}</span>
                  </h3>
                  <p className="mt-1 text-xs font-mono text-neutral-400">
                    "{thread.coreQuestion}"
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    {thread.description}
                  </p>
                </div>

                {/* Action Link */}
                <div className="lg:col-span-3 flex lg:justify-end items-center">
                  <a
                    href={toPath('thread', thread.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateThread(thread.id);
                    }}
                    className="glass-pill-btn px-4 py-2 rounded-xl text-xs font-medium text-white flex items-center gap-2 group-hover:border-white/30 transition-all cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <span>Inspect Thread</span>
                    <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Current Open Questions (Clean Accordion on Open Canvas) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-10">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              04 // EPISTEMIC FRONTIERS
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Current Open Questions
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-2xl">
              Architectural questions under active inquiry. I prioritize clear boundary definitions over speculative hype.
            </p>
          </div>

          <div className="space-y-4">
            {OPEN_QUESTIONS.map((q) => {
              const isOpen = openQuestionId === q.id;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border bg-[#0c0c0f] overflow-hidden transition-colors duration-300 ${
                    isOpen ? 'border-white/25' : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenQuestionId(isOpen ? null : q.id)}
                    aria-expanded={isOpen}
                    aria-controls={`question-panel-${q.id}`}
                    className="group w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer select-none transition-colors duration-300 hover:bg-white/[0.02] active:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-xs font-mono text-neutral-400 mt-1">
                        {q.number}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                        {q.question}
                      </h3>
                    </div>
                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen
                          ? 'bg-white text-black border-white rotate-180'
                          : 'border-white/15 text-neutral-400 group-hover:border-white/40 group-hover:text-white'
                      }`}
                    >
                      <ChevronDown size={16} aria-hidden="true" />
                    </span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        id={`question-panel-${q.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="px-6 pb-8 pt-2 border-t border-white/[0.06]"
                      >
                        {/* Narrow readable text measure with comfortable line-height */}
                        <div className="max-w-3xl space-y-6 pt-4">
                          <div>
                            <div className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider mb-2">
                              Context & Dilemma
                            </div>
                            <div className="space-y-3 text-sm text-neutral-300 leading-[1.75]">
                              <p>{q.contextP1}</p>
                              <p>{q.contextP2}</p>
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider mb-2">
                              Current Technical Stance
                            </div>
                            <div className="space-y-3 text-sm text-neutral-200 leading-[1.75] font-normal">
                              <p>{q.currentStanceP1}</p>
                              <p>{q.currentStanceP2}</p>
                            </div>
                          </div>

                          <div className="pt-2">
                            <div className="p-3.5 rounded-xl border border-white/[0.08] bg-black/40 flex items-center gap-3 text-xs font-mono text-neutral-400">
                              <Activity size={14} className="text-white/70 shrink-0" />
                              <span>Active Challenge: {q.activeChallenge}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Research Method & The Four-Pillar Principle (Flattened Hierarchy - No Nested Cards) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              05 // DISCIPLINE & GOVERNANCE
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Research Method & The Four-Pillar Principle
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-2xl">
              The architecture separates authority explicitly: reasoning proposes, policy governs, connectors execute, and external sensors prove.
            </p>
          </div>

          {/* Direct Pillar Cards on Section Grid - Flattened */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-neutral-400 mb-2">PILLAR 01</div>
                <div className="text-lg font-bold text-white tracking-tight">Planner Proposes.</div>
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                  Probabilistic models hypothesize execution paths without holding ambient execution credentials.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-white/15 bg-white/[0.03] flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-white mb-2">PILLAR 02</div>
                <div className="text-lg font-bold text-white tracking-tight">Policy Governs.</div>
                <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                  Deterministic policy kernels evaluate action boundaries, rejecting unauthorized calls out-of-band.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-neutral-400 mb-2">PILLAR 03</div>
                <div className="text-lg font-bold text-white tracking-tight">Connectors I/O.</div>
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                  Sandboxed worker processes carry out permitted primitive interactions under isolated OS namespaces.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-white/15 bg-white/[0.03] flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-white mb-2">PILLAR 04</div>
                <div className="text-lg font-bold text-white tracking-tight">Verifier Proves.</div>
                <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                  Independent observer probes test target environment deltas before any state mutation is accepted.
                </p>
              </div>
            </div>
          </div>

          {/* Research Classification Stages */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { stage: 'Hypothesis', desc: 'Formal state invariant declaration' },
              { stage: 'Concept', desc: 'Theoretical model & design study' },
              { stage: 'Prototype', desc: 'Isolated sandbox implementation' },
              { stage: 'Tested', desc: 'Adversarial benchmark validation' },
              { stage: 'Superseded', desc: 'Replaced by superior formal proof' },
            ].map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-white/[0.08] bg-[#0c0c0f] text-center"
              >
                <div className="text-[10px] font-mono text-neutral-400">STAGE 0{idx + 1}</div>
                <div className="text-sm font-semibold text-white mt-1">{step.stage}</div>
                <div className="text-[11px] text-neutral-400 mt-1 leading-normal">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Labs & Experiments (With Technical Diagram Lens) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
                06 // PROTOTYPES & LAB BENCHES
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
                Labs & Technical Experiments
              </h2>
              <p className="mt-2 text-sm text-neutral-300 max-w-xl">
                Grounded testbeds and prototype architectures investigating memory decay, policy kernels, and state diff assertions.
              </p>
            </div>
            {!isCoarsePointer && (
              <span className="hidden lg:inline text-xs font-mono text-neutral-400">
                HOVER TO INSPECT TECHNICAL SCHEMATIC
              </span>
            )}
          </div>

          {/* Featured Lab Schematic with Investigation Lens */}
          <div className="mb-12 lg:mb-10 p-5 sm:p-6 rounded-2xl border border-white/10 bg-[#0c0c0f]">
            <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-white/[0.08] text-[11px] font-mono text-neutral-400">
              <span className="text-white font-medium">SCHEMATIC: TIERED MEMORY & FILTER ARCHITECTURE</span>
              {!isCoarsePointer && <span className="hidden lg:inline">MAGNIFY LENS ACTIVE</span>}
            </div>

            <InvestigationLens label="INSPECT BUS · 1.3X">
              {/* Desktop (>=1024px), approved 3-column schematic, unchanged */}
              <div className="hidden lg:flex w-full aspect-[16/6] min-h-[220px] sm:min-h-[260px] bg-black/70 rounded-2xl border border-white/[0.06] p-6 flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span>EPOCH: 2026.09</span>
                  <span>TIERED DECAY SPECIFICATION</span>
                  <span>ISOLATION: STRICT</span>
                </div>

                <div className="grid grid-cols-3 gap-4 my-auto">
                  <div className="p-3.5 rounded-xl border border-white/15 bg-white/[0.03]">
                    <div className="text-[10px] font-mono text-neutral-400">TIER 1 (RAM)</div>
                    <div className="text-sm font-semibold text-white mt-1">Working Token Cache</div>
                    <div className="text-[10px] font-mono text-neutral-400 mt-1">Rolling Session Context</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/25 bg-white/[0.06]">
                    <div className="text-[10px] font-mono text-neutral-300">TIER 2 (VECTOR + GRAPH)</div>
                    <div className="text-sm font-semibold text-white mt-1">Episodic Index</div>
                    <div className="text-[10px] font-mono text-emerald-400 mt-1">Temporal Decay Dynamics</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/15 bg-white/[0.03]">
                    <div className="text-[10px] font-mono text-neutral-400">TIER 3 (COLD LEDGER)</div>
                    <div className="text-sm font-semibold text-white mt-1">Signed Event Ledger</div>
                    <div className="text-[10px] font-mono text-neutral-400 mt-1">Cryptographic Provenance</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 pt-3 border-t border-white/[0.06]">
                  <span>VALIDATION GOAL: PREVENT FABRICATED BELIEF DRIFT</span>
                  <span>TELEMETRY: OBSERVER ASSERTIONS</span>
                </div>
              </div>

              {/* Mobile / tablet (<1024px), content-driven height, sequential tiers */}
              <div className="lg:hidden w-full bg-black/70 rounded-2xl border border-white/[0.06] p-4 sm:p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-mono text-neutral-400">
                  <span>EPOCH: 2026.09</span>
                  <span>TIERED DECAY SPECIFICATION</span>
                  <span>ISOLATION: STRICT</span>
                </div>

                {/* Tiers, single column with connectors below 640px */}
                <div className="flex flex-col sm:hidden">
                  {MEMORY_TIERS.map((t, i) => (
                    <React.Fragment key={t.label}>
                      <div
                        className={`p-4 rounded-xl border ${
                          t.accent ? 'border-white/25 bg-white/[0.06]' : 'border-white/15 bg-white/[0.03]'
                        }`}
                      >
                        <div className={`text-[10px] font-mono ${t.accent ? 'text-neutral-300' : 'text-neutral-400'}`}>
                          {t.label}
                        </div>
                        <div className="text-sm font-semibold text-white mt-1">{t.title}</div>
                        <div className={`text-[10px] font-mono mt-1 ${t.accent ? 'text-emerald-400' : 'text-neutral-400'}`}>
                          {t.meta}
                        </div>
                      </div>
                      {i < MEMORY_TIERS.length - 1 && (
                        <div className="mx-auto h-4 w-px bg-gradient-to-b from-white/25 to-white/5" aria-hidden="true" />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Tiers, 3-column grid between 640px and 1023px */}
                <div className="hidden sm:grid grid-cols-3 gap-3">
                  {MEMORY_TIERS.map((t) => (
                    <div
                      key={t.label}
                      className={`p-3.5 rounded-xl border ${
                        t.accent ? 'border-white/25 bg-white/[0.06]' : 'border-white/15 bg-white/[0.03]'
                      }`}
                    >
                      <div className={`text-[10px] font-mono ${t.accent ? 'text-neutral-300' : 'text-neutral-400'}`}>
                        {t.label}
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">{t.title}</div>
                      <div className={`text-[10px] font-mono mt-1 ${t.accent ? 'text-emerald-400' : 'text-neutral-400'}`}>
                        {t.meta}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom metadata, stacked, contained */}
                <div className="flex flex-col gap-2 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-neutral-400">
                  <div>
                    <span className="text-neutral-500">VALIDATION GOAL:</span> PREVENT FABRICATED BELIEF DRIFT
                  </div>
                  <div>
                    <span className="text-neutral-500">TELEMETRY:</span> OBSERVER ASSERTIONS
                  </div>
                </div>
              </div>
            </InvestigationLens>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RESEARCH_LABS.map((lab) => (
              <div
                key={lab.id}
                className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-medium text-white px-2 py-0.5 rounded border border-white/15 bg-white/[0.04]">
                      {lab.code}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-300 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08]">
                      {lab.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {lab.title}
                  </h3>
                  <div className="text-xs font-mono text-neutral-400 mt-1">{lab.focus}</div>

                  <p className="mt-3 text-sm text-neutral-300 leading-relaxed font-normal">
                    {lab.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.06] text-xs font-mono text-neutral-400">
                  <span className="text-neutral-500 block mb-1">VALIDATION CRITERIA:</span>
                  <p className="text-neutral-300 font-sans text-xs leading-relaxed">{lab.verificationCriteria}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Research Notes / Writing Links - Quiet ending with generous breathing room before footer */}
      <section className="relative w-full py-12 sm:py-16 pb-24 sm:pb-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
                07 // PUBLICATIONS
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
                Research Notes & Essays
              </h2>
            </div>
            <span className="text-xs font-mono text-neutral-400">
              TECHNICAL ESSAYS & PROOFS
            </span>
          </div>

          <div className="space-y-4">
            {ESSAYS.map((essay) => (
              <a
                key={essay.id}
                href={toPath('article', essay.id)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateEssay(essay.id);
                }}
                className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] glint hover:border-white/25 transition-all duration-200 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6 group no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-400 mb-2">
                    <span>{essay.date}</span>
                    <span>·</span>
                    <span>{essay.readTime}</span>
                    <span>·</span>
                    <span className="text-emerald-400">{essay.status}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-neutral-200 transition-colors">
                    <span data-morph className="inline-block">{essay.title}</span>
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-neutral-400 line-clamp-2">
                    {essay.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-neutral-300 group-hover:text-white shrink-0">
                  <span>Read Publication</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
