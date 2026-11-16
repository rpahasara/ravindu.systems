import React from 'react';
import { motion } from 'motion/react';
import { MapPin, ArrowRight } from 'lucide-react';
import { toPath } from '../lib/routes';

interface AboutPageProps {
  onContactClick: () => void;
  onNavigateResearch: () => void;
  onNavigateWork: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onContactClick,
  onNavigateResearch,
  onNavigateWork,
}) => {
  const convictions = [
    {
      title: 'Continuity over novelty.',
      text: 'The AI field chases benchmark spikes and demo novelties. Durable systems come from solving the hard structural problems: state persistence, deterministic governance, and coherence across time.',
    },
    {
      title: 'Architecture over prompt engineering.',
      text: 'You cannot coax reliability out of an inherently probabilistic model through clever wording alone. Safety, security, and predictability require out-of-band kernel architectures, least-privilege tokens, and formal runtime isolation.',
    },
    {
      title: 'Verification over assumption.',
      text: 'Software autonomy without independent sensor verification is reckless optimism. No action should be deemed complete because an agent declared it finished; external environmental deltas must confirm it.',
    },
    {
      title: 'Autonomy requires boundaries.',
      text: 'Intelligence is generative, but authority must be bounded. A system without hard constraints is a hazard; a system with explicit, earned permissions can be trusted with production responsibilities.',
    },
  ];

  const milestones = [
    {
      period: '2025 – Present',
      role: 'Independent AI Systems Researcher',
      focus: 'Independent R&D into cognitive continuity, deterministic policy kernels, and substrate-agnostic agent architectures.',
      detail: 'Investigating memory graph testbeds, state decay dynamics, and out-of-band action mediation protocols.',
    },
    {
      period: '2023 – 2025',
      role: 'Senior Platform & Cloud Systems Engineer',
      focus: 'Multi-region Kubernetes platforms, GitOps reconciliation, and high-concurrency cloud infrastructure.',
      detail: 'Architected automated self-healing clusters, zero-downtime canary delivery, and eBPF-driven telemetry fabrics.',
    },
    {
      period: '2021 – 2023',
      role: 'DevSecOps & Reliability Specialist',
      focus: 'Cryptographic supply-chain security, automated SLSA-3 build provenance, and admission control policies.',
      detail: 'Implemented container image signing and automated vulnerability triage pipelines across distributed infrastructure.',
    },
    {
      period: 'Foundational',
      role: 'Systems & Distributed Computing',
      focus: 'Linux kernel fundamentals, networking protocols, stateful storage systems, and operating system virtualization.',
      detail: 'Built deep foundations in container runtimes, process isolation namespaces, and concurrent architecture.',
    },
  ];

  const stackCategories = [
    {
      name: 'Runtimes & Systems',
      items: ['Linux / eBPF', 'Docker / gVisor', 'Kubernetes', 'Go', 'TypeScript / Node.js', 'Python'],
    },
    {
      name: 'Cloud & Infrastructure',
      items: ['AWS / GCP', 'Terraform / OpenTofu', 'ArgoCD / GitOps', 'Cilium Service Mesh', 'Consul / Vault'],
    },
    {
      name: 'Observability & Security',
      items: ['OpenTelemetry', 'Prometheus / Grafana', 'Cosign / Sigstore', 'Kyverno', 'Trivy / SLSA-3'],
    },
    {
      name: 'AI R&D Testbeds',
      items: ['Vector Graph DBs', 'Policy Kernels (Rego/Wasm)', 'State Diff Engines', 'Foundational LLMs'],
    },
  ];

  return (
    <div className="w-full bg-black text-white selection:bg-white selection:text-black">
      {/* 1. About Hero */}
      <section className="relative w-full pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-12 sm:pb-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          {/* Identity Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-mono text-neutral-300 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>RESEARCHER & SYSTEMS ENGINEER</span>
            <span className="text-neutral-600">|</span>
            <span className="text-neutral-400 flex items-center gap-1">
              <MapPin size={11} /> Sri Lanka
            </span>
          </motion.div>

          <h1
            data-vt-title
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] max-w-4xl"
          >
            <span className="line-mask">
              <span style={{ '--d': '120ms' } as React.CSSProperties}>
            Ravindu Pahasara
              </span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg md:text-xl text-neutral-300 font-normal leading-relaxed max-w-2xl"
          >
            Independent AI Systems Researcher & Platform Engineer. I work across cognitive continuity, deterministic governance, and high-reliability cloud systems.
          </motion.p>
        </div>
      </section>

      {/* 2. Practice Split: 60% Research / 40% Platform Systems */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-10">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              01 // PRACTICE FOCUS
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Dual Practice Focus
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-xl">
              A deliberate split between autonomous systems research and production platform engineering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* 60% Research */}
            <div className="md:col-span-7 p-8 rounded-3xl border border-white/15 bg-gradient-to-b from-[#141418] to-[#08080a] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                  <span className="text-xs font-mono text-white font-medium">60% PRACTICE FOCUS</span>
                  <span className="text-xs font-mono text-emerald-400">INDEPENDENT R&D</span>
                </div>

                <h3 className="text-2xl font-bold text-white tracking-tight">
                  Independent AI Systems Research
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed font-normal">
                  Investigating how autonomous systems can maintain cognitive continuity, episodic memory integrity, and deterministic safety bounds across months of uptime and substrate model upgrades.
                </p>

                <div className="mt-6 space-y-2 text-xs font-mono text-neutral-400">
                  <div className="flex items-center gap-2">
                    <span className="text-white">·</span>
                    <span>Memory & Temporal Decay Dynamics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white">·</span>
                    <span>Deterministic Policy Kernels & Out-of-Band Tool Mediation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white">·</span>
                    <span>Observer Delta Assertions & Independent Sensor Probes</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/[0.08]">
                <a
                  href={toPath('research')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateResearch();
                  }}
                  className="glass-pill-btn px-4 py-2 rounded-xl text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <span>Explore Research Lab</span>
                  <ArrowRight size={13} />
                </a>
              </div>
            </div>

            {/* 40% Systems Engineering */}
            <div className="md:col-span-5 p-8 rounded-3xl border border-white/10 bg-[#0c0c0f] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                  <span className="text-xs font-mono text-neutral-400">40% PRACTICE FOCUS</span>
                  <span className="text-xs font-mono text-neutral-300">PLATFORM SYSTEMS</span>
                </div>

                <h3 className="text-2xl font-bold text-white tracking-tight">
                  Platform & Cloud Engineering
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed font-normal">
                  High-reliability infrastructure, automated supply-chain verification (SLSA-3), declarative Kubernetes architectures, and eBPF observability backbones.
                </p>

                <div className="mt-6 space-y-2 text-xs font-mono text-neutral-400">
                  <div className="flex items-center gap-2">
                    <span className="text-white">·</span>
                    <span>Multi-Region Cloud GitOps & Self-Healing Topologies</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white">·</span>
                    <span>Cryptographic Provenance & Container Admission Controls</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white">·</span>
                    <span>Proactive Circuit-Breaking & Observability Telemetry</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/[0.08]">
                <a
                  href={toPath('work')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateWork();
                  }}
                  className="glass-pill-btn px-4 py-2 rounded-xl text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <span>View Engineering Work</span>
                  <ArrowRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Guiding Convictions (Principles) */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              02 // PHILOSOPHY
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Guiding Convictions
            </h2>
            <p className="mt-2 text-sm text-neutral-300 max-w-xl">
              The axioms behind how I approach autonomous software and platform design.
            </p>
          </div>

          <div className="space-y-6">
            {convictions.map((c, idx) => (
              <div
                key={idx}
                className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0c0c0f] flex flex-col md:flex-row md:items-start justify-between gap-6"
              >
                <div className="md:w-1/3">
                  <span className="text-[10px] font-mono text-neutral-400 block mb-1">
                    AXIOM 0{idx + 1}
                  </span>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {c.title}
                  </h3>
                </div>
                <div className="md:w-2/3">
                  <p className="text-sm text-neutral-300 leading-relaxed font-normal">
                    {c.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trajectory & Milestones */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-12">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              03 // TRAJECTORY
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Milestones & Background
            </h2>
          </div>

          <div className="relative border-l border-white/10 pl-6 sm:pl-8 space-y-10 ml-3">
            {milestones.map((m, idx) => (
              <div key={idx} className="relative">
                {/* Timeline node dot */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-3.5 h-3.5 rounded-full border border-white/30 bg-black flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>

                <div className="text-xs font-mono text-neutral-400 mb-1">
                  {m.period}
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {m.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-neutral-300">
                  {m.focus}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Operating Stack & Tools */}
      <section className="relative w-full py-12 sm:py-14 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-10">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block mb-2">
              04 // TOOLCHAIN
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight">
              Operating Stack & Systems Tooling
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stackCategories.map((cat, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-white/10 bg-[#0c0c0f]"
              >
                <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 pb-3 border-b border-white/[0.08] mb-4">
                  {cat.name}
                </h4>
                <ul className="space-y-2.5">
                  {cat.items.map((item, iIdx) => (
                    <li
                      key={iIdx}
                      className="text-xs sm:text-sm font-mono text-neutral-300 flex items-center gap-2"
                    >
                      <span className="text-neutral-600">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Closing Statement & CTA */}
      <section className="relative w-full py-12 sm:py-16 pb-24 sm:pb-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="w-full max-w-[1440px] mx-auto">
          <div
            className="relative rounded-3xl sm:rounded-[36px] border border-white/10 bg-gradient-to-b from-[#121216] to-[#08080a] px-6 sm:px-12 lg:px-20 py-8 sm:py-9 md:py-10 text-center flex flex-col items-center justify-center overflow-hidden"
            style={{
              boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 20px 50px rgba(0, 0, 0, 0.7)',
            }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-bold tracking-tight text-white leading-tight max-w-2xl">
              Let’s talk about systems.
            </h2>
            <p className="mt-3 text-xs sm:text-sm md:text-base text-neutral-300 max-w-xl leading-relaxed font-normal">
              Open to research collaborations, platform architecture consultations, and technical questions about persistent autonomous systems.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <a
                href={toPath('contact')}
                onClick={(e) => {
                  e.preventDefault();
                  onContactClick();
                }}
                className="glass-cta-primary px-7 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-white transition-all cursor-pointer no-underline inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                Get in Touch
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
