import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ESSAYS } from '../data/siteData';
import { toPath } from '../lib/routes';

interface WritingPageProps {
  onNavigateEssay: (essayId: string) => void;
  onNavigateThread: (threadId: string) => void;
  onContactClick: () => void;
}

export const WritingPage: React.FC<WritingPageProps> = ({
  onNavigateEssay,
  onNavigateThread,
  onContactClick,
}) => {
  const featuredEssay = ESSAYS[0]; // Memory Is Not Truth

  const archiveEssays = [
    ...ESSAYS,
    {
      id: 'planner-governor-separation',
      slug: 'planner-governor-separation',
      title: 'The Planner-Governor Separation Principle in Autonomous Software',
      subtitle: 'Why prompt engineering cannot substitute for kernel-level execution boundaries.',
      categoryBadge: 'TECHNICAL NOTE // GOVERNANCE',
      status: 'In Review' as const,
      date: 'In Review',
      readTime: 'Technical Paper',
      abstract: 'Formalizing the boundary between generative planning outputs and zero-trust system I/O.',
      contentMarkdown: '',
    },
    {
      id: 'continuity-curves',
      slug: 'continuity-curves',
      title: 'Continuity Curves: Engineering Decay and Relevance in Long-Horizon Memory',
      subtitle: 'Mathematical formulations for memory eviction, consolidation, and invariant pinning.',
      categoryBadge: 'TECHNICAL NOTE // MEMORY',
      status: 'Draft' as const,
      date: 'In Progress',
      readTime: 'Research Draft',
      abstract: 'Investigating monotonic forgetting dynamics for continuous agent operation.',
      contentMarkdown: '',
    },
    {
      id: 'slsa-3-ai-systems',
      slug: 'slsa-3-ai-systems',
      title: 'SLSA-3 and Beyond: Building Verifiable Supply Chains for AI Systems',
      subtitle: 'Provenance, model weight attestation, and cryptographically verified runtime environments.',
      categoryBadge: 'TECHNICAL NOTE // SUPPLY CHAIN',
      status: 'Planned' as const,
      date: 'Planned',
      readTime: 'Research Brief',
      abstract: 'Extending supply-chain security standards to generative weights and tool interfaces.',
      contentMarkdown: '',
    },
  ];

  return (
    <div className="w-full bg-black text-white selection:bg-white selection:text-black">
      {/* 1. Writing Hero */}
      <section className="relative w-full pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-12 sm:pb-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          {/* Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-mono text-neutral-300 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>TECHNICAL PUBLICATIONS</span>
            <span className="text-neutral-600">|</span>
            <span className="text-neutral-400">ESSAYS & ARGUMENTS</span>
          </motion.div>

          <h1
            data-vt-title
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] max-w-4xl"
          >
            <span className="line-mask">
              <span style={{ '--d': '120ms' } as React.CSSProperties}>
            Writing about systems.
              </span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg md:text-xl text-neutral-300 font-normal leading-relaxed max-w-2xl"
          >
            Research notes, technical arguments, engineering observations, and questions in progress. Focused on cognitive state boundaries, verification, and autonomous continuity.
          </motion.p>
        </div>
      </section>

      {/* 2. Featured Essay: Memory Is Not Truth */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-6">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              01 // FEATURED ESSAY
            </span>
          </div>

          <a
            href={toPath('article', featuredEssay.id)}
            onClick={(e) => {
              e.preventDefault();
              onNavigateEssay(featuredEssay.id);
            }}
            className="relative block rounded-3xl border border-white/15 bg-gradient-to-b from-[#141418] to-[#08080a] p-8 sm:p-12 lg:p-14 glint hover:border-white/30 transition-all duration-300 cursor-pointer group no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            style={{
              boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), 0 25px 60px rgba(0, 0, 0, 0.7)',
            }}
          >
            <div className="max-w-4xl">
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-400 mb-6">
                <span className="px-2.5 py-0.5 rounded-full border border-white/20 bg-white/[0.06] text-white">
                  LEAD ESSAY
                </span>
                <span>·</span>
                <span>{featuredEssay.date}</span>
                <span>·</span>
                <span>{featuredEssay.readTime}</span>
                <span>·</span>
                <span className="text-emerald-400 font-medium">{featuredEssay.status}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight group-hover:text-neutral-200 transition-colors">
                <span data-morph className="inline-block">{featuredEssay.title}</span>
              </h2>

              <p className="mt-4 text-base sm:text-xl text-neutral-300 leading-relaxed font-normal">
                {featuredEssay.subtitle}
              </p>

              <div className="mt-6 p-5 sm:p-6 rounded-2xl border border-white/10 bg-black/50 text-neutral-300 text-sm leading-relaxed italic max-w-3xl">
                "{featuredEssay.abstract}"
              </div>

              <div className="mt-8 flex items-center gap-3 text-sm font-medium text-white">
                <span className="underline underline-offset-4 decoration-white/40 group-hover:decoration-white transition-colors">
                  Read Full Publication
                </span>
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </a>
        </div>
      </section>

      {/* 3. Writing Archive (Editorial Rows) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-10">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              02 // ESSAYS & DRAFTS
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Writing Archive
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-xl">
              Arguments across epistemology, platform reliability, governance, and model replacement.
            </p>
          </div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {archiveEssays.map((essay, idx) => {
              const isClickable = essay.status === 'Published';
              const rowClass = `py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start transition-colors group ${
                isClickable ? 'cursor-pointer hover:bg-white/[0.015]' : 'opacity-70 cursor-default'
              }`;

              const rowContent = (
                <>
                  <div className="lg:col-span-3 flex items-center lg:flex-col lg:items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-medium text-white px-2 py-0.5 rounded border border-white/15 bg-white/[0.04]">
                        ESSAY 0{idx + 1}
                      </span>
                      <span
                        className={`text-xs font-mono ${
                          essay.status === 'Published'
                            ? 'text-emerald-400'
                            : essay.status === 'In Review'
                            ? 'text-neutral-300'
                            : 'text-neutral-500'
                        }`}
                      >
                        {essay.status}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-neutral-400 lg:mt-2">
                      {essay.date} · {essay.readTime}
                    </span>
                  </div>

                  <div className="lg:col-span-7">
                    <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-neutral-200 transition-colors">
                      <span data-morph className="inline-block">{essay.title}</span>
                    </h3>
                    <p className="mt-2 text-sm text-neutral-300 leading-relaxed font-normal">
                      {essay.subtitle}
                    </p>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      {essay.abstract}
                    </p>
                  </div>

                  <div className="lg:col-span-2 flex lg:justify-end items-center">
                    {isClickable ? (
                      <span
                        className="glass-pill-btn px-4 py-2 rounded-xl text-xs font-medium text-white flex items-center gap-1.5 transition-all group-hover:border-white/30"
                      >
                        <span>Read</span>
                        <ArrowRight size={13} />
                      </span>
                    ) : (
                      <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                        {essay.status}
                      </span>
                    )}
                  </div>
                </>
              );

              return isClickable ? (
                <a
                  key={essay.id}
                  href={toPath('article', essay.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateEssay(essay.id);
                  }}
                  className={`${rowClass} no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70`}
                >
                  {rowContent}
                </a>
              ) : (
                <div key={essay.id} className={rowClass}>
                  {rowContent}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Research Connection Section - Quiet ending before shared footer */}
      <section className="relative w-full py-12 sm:py-16 pb-24 sm:pb-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-10">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              03 // SYNTHESIS
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Connecting Writing to Active Research
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-xl">
              Every essay starts from a problem in the lab and stays close to live systems design.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-2">
                  CORRESPONDING THREAD
                </span>
                <h3 className="text-lg font-bold text-white">
                  Memory & Continuity (TH-01)
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Linked directly to the arguments presented in <em>"Memory Is Not Truth"</em>. Focuses on vector-graph hybrid decay, token pollution prevention, and cold ledger hashing.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.06]">
                <a
                  href={toPath('thread', 'thread-01')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateThread('thread-01');
                  }}
                  className="text-xs font-mono text-neutral-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
                >
                  <span>Explore Research Thread 01</span>
                  <ArrowRight size={13} />
                </a>
              </div>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-2">
                  CORRESPONDING THREAD
                </span>
                <h3 className="text-lg font-bold text-white">
                  Governed Autonomy & Verification (TH-02 & TH-03)
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Linked to <em>"Execution Is Not Success"</em>. Examines why exit code 0 is an untrusted signal and how independent sensor probes prove environment deltas.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.06]">
                <a
                  href={toPath('thread', 'thread-02')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateThread('thread-02');
                  }}
                  className="text-xs font-mono text-neutral-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
                >
                  <span>Explore Research Thread 02</span>
                  <ArrowRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
