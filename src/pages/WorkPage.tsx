import React from 'react';
import { motion } from 'motion/react';
import {
  Server,
  Activity,
  Cpu,
  GitPullRequest,
  CheckCircle,
  ArrowRight,
  Terminal,
  Lock,
} from 'lucide-react';
import { WORK_CASE_STUDIES, ESSAYS } from '../data/siteData';
import { InvestigationLens } from '../components/InvestigationLens';
import { toPath } from '../lib/routes';

interface WorkPageProps {
  onNavigateEssay: (essayId: string) => void;
  onContactClick: () => void;
}

export const WorkPage: React.FC<WorkPageProps> = ({ onNavigateEssay, onContactClick }) => {
  // Touch / coarse-pointer devices: the hover magnifier and its instruction are
  // desktop-only, so suppress the "HOVER TO MAGNIFY" hint on such devices.
  const [isCoarsePointer, setIsCoarsePointer] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Deep links such as /work#case-devsecops: the page is a lazy chunk, so the
  // browser's own fragment scroll runs before the target exists. Scroll once here.
  React.useEffect(() => {
    const id = window.location.hash.replace(/^#/, '');
    if (!id) return;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  }, []);

  const engineeringAreas = [
    {
      title: 'Cloud & Platform Engineering',
      desc: 'Declarative GitOps topologies, multi-region Kubernetes clusters, and automated self-healing primitives.',
      icon: Server,
    },
    {
      title: 'DevSecOps & Supply Chain',
      desc: 'SLSA-3 provenance attestation, cryptographic container signing, admission control policies, and zero-trust pipeline architectures.',
      icon: Lock,
    },
    {
      title: 'Reliability & Observability',
      desc: 'eBPF kernel telemetry, distributed tracing, automated load-shedding, and circuit-breaking before user-facing failure occurs.',
      icon: Activity,
    },
    {
      title: 'CI/CD & Automation',
      desc: 'Immutable deployment pipelines, ephemeral staging environments, canary rollouts, and deterministic infrastructure reconciliation.',
      icon: GitPullRequest,
    },
    {
      title: 'Infrastructure as Code',
      desc: 'Modular Terraform and OpenTofu blueprints enforcing static security rules, cost bounds, and state drift prevention.',
      icon: Terminal,
    },
    {
      title: 'MLOps & Inference Systems',
      desc: 'Inference proxy gateways, persistent state backplanes, and sandboxed execution runtimes for autonomous models.',
      icon: Cpu,
    },
  ];

  const engineeringPrinciples = [
    {
      number: '01',
      statement: 'Make change repeatable.',
      elaboration:
        'If an operation requires manual intervention or tribal knowledge, it is a defect. Every infrastructure state mutation must be declared in version control, reviewed under peer governance, and applied through deterministic reconcilers.',
    },
    {
      number: '02',
      statement: 'Design within the limits.',
      elaboration:
        'Resilience is not achieved by assuming unlimited memory, compute, or network bandwidth. It is earned by establishing hard quotas, graceful degradation circuits, and predictable backpressure policies when limits are approached.',
    },
    {
      number: '03',
      statement: 'Promotion is a sequence of earned permissions.',
      elaboration:
        'No artifact reaches production merely because it passed a build step. Code earns deployment privileges through signed provenance, verified vulnerability scans, integration delta tests, and cryptographically attested admission gates.',
    },
    {
      number: '04',
      statement: 'Deployment success ≠ runtime success.',
      elaboration:
        'A container reporting healthy startup does not mean the system is functioning. True success is only confirmed when external synthetic probes prove target system invariants and SLO thresholds under live conditions.',
    },
    {
      number: '05',
      statement: 'Evidence must say what was actually checked.',
      elaboration:
        'Generic pass marks and stdout logs provide false security. Verification reports must explicitly declare the exact assertion, the baseline state, the mutation applied, and the independent telemetry sensor that certified the result.',
    },
  ];

  return (
    <div className="w-full bg-black text-white selection:bg-white selection:text-black">
      {/* 1. Work Hero */}
      <section className="relative w-full pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-12 sm:pb-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          {/* Work Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-mono text-neutral-300 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>SYSTEMS & PLATFORM PORTFOLIO</span>
            <span className="text-neutral-600">|</span>
            <span className="text-neutral-400">HIGH-RELIABILITY INFRASTRUCTURE</span>
          </motion.div>

          <h1
            data-vt-title
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] max-w-4xl"
          >
            <span className="line-mask">
              <span style={{ '--d': '120ms' } as React.CSSProperties}>
            Engineering systems that hold up under pressure.
              </span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg md:text-xl text-neutral-300 font-normal leading-relaxed max-w-2xl"
          >
            Cloud, DevSecOps, platform engineering, reliability, automation, and AI-enabled infrastructure, built with zero-trust defaults.
          </motion.p>
        </div>
      </section>

      {/* 2. Selected Engineering Work (Editorial Case Studies) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              01 // CASE STUDIES
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Selected Engineering Systems
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-2xl">
              Architectural case studies covering zero-downtime operations, supply-chain verification, and hardened infrastructure.
            </p>
            <p className="mt-4 text-xs text-neutral-400 max-w-2xl leading-relaxed border-l border-white/15 pl-3">
              Each study is labelled by type: reference architecture, engineering pattern, system study, or
              illustrative case study. They describe designs and their verification criteria. They are not client
              engagements, and no client names, private repositories, or production metrics are disclosed.
            </p>
          </div>

          {/* Large Editorial Cards */}
          <div className="space-y-12">
            {WORK_CASE_STUDIES.map((study) => (
              <article
                key={study.id}
                id={study.id}
                aria-labelledby={`${study.id}-title`}
                className="scroll-mt-28 rounded-3xl border border-white/10 bg-gradient-to-b from-[#111115] to-[#070709] p-6 sm:p-8 lg:p-10"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-mono font-medium text-white px-2.5 py-1 rounded border border-white/15 bg-white/[0.04]">
                      {study.code}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 bg-white/[0.03] text-neutral-300 uppercase tracking-wider">
                      {study.typeBadge}
                    </span>
                    <span className="text-xs font-mono text-neutral-400">
                      {study.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {study.technologies.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-white/[0.08] bg-black/40 text-neutral-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Title & Scope */}
                <div className="mt-6">
                  <h3 id={`${study.id}-title`} className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {study.title}
                  </h3>
                  <p className="mt-3 text-base text-neutral-300 leading-relaxed max-w-3xl">
                    {study.impactSummary}
                  </p>
                </div>

                {/* Study-specific architecture blueprint. One responsive markup tree
                    (no hidden desktop/mobile duplicates), rendered as an ordered list
                    so the stage sequence is announced correctly. */}
                <figure className="my-8 p-4 sm:p-5 rounded-2xl border border-white/10 bg-[#09090c]">
                  <figcaption className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.06] text-[11px] font-mono text-neutral-400">
                    <span>ARCHITECTURE BLUEPRINT // {study.code}</span>
                    {!isCoarsePointer && (
                      <span className="hidden lg:inline text-neutral-400" aria-hidden="true">
                        HOVER TO MAGNIFY
                      </span>
                    )}
                  </figcaption>

                  <InvestigationLens label="INSPECT BLUEPRINT · 1.3X">
                    <div className="w-full bg-black/80 rounded-xl border border-white/[0.06] p-4 sm:p-6 flex flex-col gap-5">
                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 text-center sm:text-left">
                        {[
                          { k: 'Input', v: study.blueprint.input },
                          { k: 'Control plane', v: study.blueprint.control },
                          { k: 'Output', v: study.blueprint.output },
                        ].map((row, rIdx) => (
                          <div key={row.k} className={rIdx === 1 ? 'sm:text-center' : rIdx === 2 ? 'sm:text-right' : ''}>
                            <dt className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">{row.k}</dt>
                            <dd className={`text-xs sm:text-sm mt-0.5 ${rIdx === 1 ? 'text-white font-medium' : 'text-neutral-300'}`}>
                              {row.v}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 list-none p-0" aria-label={`${study.code} stage sequence`}>
                        {study.blueprint.stages.map((s, sIdx) => (
                          <li
                            key={s.title}
                            className={`p-3.5 rounded-lg border text-center ${
                              s.accent ? 'border-white/20 bg-white/[0.06]' : 'border-white/10 bg-white/[0.02]'
                            }`}
                          >
                            <div className={`text-[10px] font-mono ${s.accent ? 'text-neutral-300' : 'text-neutral-400'}`}>
                              STAGE 0{sIdx + 1}
                            </div>
                            <div className="text-sm font-medium text-white mt-1">{s.title}</div>
                            <div className={`text-[10px] font-mono mt-1 ${s.accent ? 'text-emerald-400' : 'text-neutral-400'}`}>
                              {s.meta}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </InvestigationLens>
                </figure>

                {/* Challenge & Architecture Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-sm">
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                      Systemic Challenge:
                    </h4>
                    <p className="text-neutral-300 leading-relaxed">
                      {study.challenge}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                      Architecture & Topology:
                    </h4>
                    <p className="text-neutral-300 leading-relaxed font-mono text-xs">
                      {study.architecture}
                    </p>
                  </div>
                </div>

                {/* Verification Evidence Proof List */}
                <div className="mt-8 pt-6 border-t border-white/[0.08]">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-white mb-3 flex items-center gap-2">
                    <CheckCircle size={14} className="text-emerald-400" />
                    <span>Verification criteria:</span>
                  </h4>
                  <ul className="space-y-2">
                    {study.verificationProof.map((proof, pIdx) => (
                      <li
                        key={pIdx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-300 font-mono"
                      >
                        <span className="text-neutral-500 mt-0.5">·</span>
                        <span>{proof}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {study.furtherReading && study.furtherReading.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                    <span className="font-mono uppercase tracking-wider text-neutral-500">Built on</span>
                    {study.furtherReading.map((r) => (
                      <a
                        key={r.url}
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-neutral-300 hover:text-white underline underline-offset-4 decoration-white/20 hover:decoration-white"
                      >
                        {r.title}
                        <span className="sr-only"> ({r.source}, opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Engineering Competency Areas */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              02 // CAPABILITIES
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Engineering Competency Areas
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {engineeringAreas.map((area, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl border border-white/15 bg-white/[0.04] flex items-center justify-center text-white mb-4">
                    <area.icon size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {area.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                    {area.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Engineering Principles (Strong Editorial Statements) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              03 // DISCIPLINE
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Engineering Principles
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-2xl">
              Principles refined through production outages, architectural failures, and high-concurrency systems design.
            </p>
          </div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {engineeringPrinciples.map((principle) => (
              <div key={principle.number} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-2 font-mono text-xs text-neutral-400">
                  RULE {principle.number}
                </div>
                <div className="md:col-span-5 text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {principle.statement}
                </div>
                <div className="md:col-span-5 text-sm text-neutral-300 leading-relaxed font-normal">
                  {principle.elaboration}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Related Writing & Technical Arguments - Quiet ending before shared footer */}
      <section className="relative w-full py-12 sm:py-16 pb-24 sm:pb-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
                04 // PUBLICATIONS
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
                Related Technical Notes
              </h2>
            </div>
            <span className="text-xs font-mono text-neutral-400">
              ENGINEERING ESSAYS & PAPERS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ESSAYS.slice(0, 2).map((essay) => (
              <a
                key={essay.id}
                href={toPath('article', essay.id)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateEssay(essay.id);
                }}
                className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] glint hover:border-white/25 transition-all cursor-pointer flex flex-col justify-between group no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <div>
                  <div className="flex items-center gap-3 text-xs font-mono text-neutral-400 mb-2">
                    <span>{essay.date}</span>
                    <span>·</span>
                    <span>{essay.readTime}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-neutral-200 transition-colors">
                    <span data-morph className="inline-block">{essay.title}</span>
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    {essay.subtitle}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-neutral-300">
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
