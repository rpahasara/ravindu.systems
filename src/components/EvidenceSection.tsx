import React, { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ESSAYS, RESEARCH_THREADS, WORK_CASE_STUDIES } from '../data/siteData';
import { toPath, type PageView } from '../lib/routes';

interface EvidenceSectionProps {
  onNavigate?: (page: PageView, param?: string) => void;
}

// Homepage evidence: one line of thinking traced through three real, published
// artifacts on this site. Every field is read from the existing data model, and
// each card states plainly what kind of artifact it is. No metrics, no claims.
const THREAD_ID = 'thread-02';
const ESSAY_ID = 'execution-is-not-success';
const STUDY_ID = 'case-devsecops';

export const EvidenceSection: React.FC<EvidenceSectionProps> = ({ onNavigate }) => {
  const lineRef = useRef<HTMLDivElement>(null);
  const lineIn = useInView(lineRef, { once: true, margin: '-80px' });
  const thread = RESEARCH_THREADS.find((t) => t.id === THREAD_ID);
  const essay = ESSAYS.find((e) => e.id === ESSAY_ID);
  const study = WORK_CASE_STUDIES.find((s) => s.id === STUDY_ID);
  if (!thread || !essay || !study) return null;

  const items = [
    {
      key: 'question',
      step: 'Question',
      kind: `Research thread · ${thread.code} · ${thread.status}`,
      title: thread.title,
      body: thread.coreQuestion,
      href: toPath('thread', thread.id),
      cta: 'Read the thread',
      go: () => onNavigate?.('thread', thread.id),
    },
    {
      key: 'argue',
      step: 'Argue',
      kind: `Technical note · ${essay.date} · ${essay.readTime}`,
      title: essay.title,
      body: essay.subtitle,
      href: toPath('article', essay.slug),
      cta: 'Read the note',
      go: () => onNavigate?.('article', essay.slug),
    },
    {
      key: 'build',
      step: 'Build & verify',
      kind: `${study.typeBadge.toLowerCase().replace(/^\w/, (c) => c.toUpperCase())} · ${study.code}`,
      title: study.title,
      body: study.impactSummary,
      href: `${toPath('work')}#${study.id}`,
      cta: 'See the pattern',
      // Keep the fragment so the work page can scroll to this study on arrival.
      go: () => {
        window.history.pushState({}, '', `${toPath('work')}#${study.id}`);
        onNavigate?.('work');
      },
    },
  ];

  return (
    <section
      id="evidence"
      aria-labelledby="evidence-heading"
      className="relative w-full pb-24 sm:pb-32 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20"
    >
      <div className="w-full max-w-[1600px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-12 border-t border-white/[0.08]">
          <div className="max-w-2xl">
            <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
              EVIDENCE
            </span>
            <h2
              id="evidence-heading"
              className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.08]"
            >
              One idea, followed through.
            </h2>
            <p className="mt-4 text-neutral-400 text-sm sm:text-base leading-relaxed">
              Running an action is not proof that it worked. The same principle, traced through a research
              thread, a published technical note, and an engineering pattern.
            </p>
          </div>
        </div>

        {/* One line through all three: question → argument → built pattern */}
        <div ref={lineRef} aria-hidden="true" className="hidden md:block relative h-px mt-12 bg-white/[0.07]">
          <div
            data-in={lineIn}
            className="rule-draw absolute inset-0 bg-gradient-to-r from-white/80 via-white/50 to-white/10"
          />
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute top-1/2 w-[7px] h-[7px] -mt-[3.5px] rounded-full bg-white transition-all duration-700"
              style={{
                left: `calc(${i} * (100% + 1.5rem) / 3 + 1.75rem)`,
                opacity: lineIn ? 1 : 0,
                transform: lineIn ? 'scale(1)' : 'scale(0)',
                transitionDelay: `${250 + i * 280}ms`,
              }}
            />
          ))}
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 mt-10 md:mt-6 list-none p-0">
          {items.map((item, idx) => (
            <motion.li
              key={item.key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="h-full"
            >
              <a
                id={`evidence-${item.key}`}
                href={item.href}
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  item.go();
                }}
                className="group h-full flex flex-col justify-between p-6 sm:p-7 rounded-2xl border border-white/10 bg-[#0b0b0e] glint hover:border-white/25 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400">
                    <span className="text-white/90">0{idx + 1}</span>
                    <span aria-hidden="true">//</span>
                    <span className="uppercase tracking-widest">{item.step}</span>
                  </div>
                  <div className="mt-5 text-[11px] font-mono text-neutral-500">{item.kind}</div>
                  <h3 className="mt-2 text-lg sm:text-xl font-semibold text-white tracking-tight leading-snug">
                    {item.key === 'build' ? item.title : <span data-morph className="inline-block">{item.title}</span>}
                  </h3>
                  <p className="mt-2.5 text-sm text-neutral-400 leading-relaxed">{item.body}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-neutral-300 group-hover:text-white">
                  <span>{item.cta}</span>
                  <span className="arrow-loop arrow-loop-x"><ArrowRight size={14} aria-hidden="true" /></span>
                </div>
              </a>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};
