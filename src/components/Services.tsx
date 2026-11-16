import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { WORK_CASE_STUDIES } from '../data/siteData';
import { toPath } from '../lib/routes';
import { InstrumentCard, type InstrumentStep } from './instruments/InstrumentCard';
import { ThreadStage } from './instruments/ThreadStage';
import { LoopStage } from './instruments/LoopStage';
import { GateStage } from './instruments/GateStage';

type NavigateFn = (
  page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread',
  param?: string,
) => void;

interface ServicesProps {
  onNavigate?: NavigateFn;
}

// Three disciplines, three instruments, three primitives:
//   LINE  an identity thread that stays unbroken while memory and runtime change
//   LOOP  a control loop that keeps pulling live state back to declared state
//   GATE  a checkpoint that admits only what can prove where it came from
// They share one frame, one accent (a verified state) and one conductor, so the row
// reads as a single system rather than three decorated cards.

// What the research through LILITH OS investigates, as a sequence of states. These are
// research questions drawn as a model, not a description of private internals.
const LILITH_STEPS: InstrumentStep[] = [
  { title: 'Propose', meta: 'candidate memory', note: 'A candidate memory waits outside the record.' },
  { title: 'Approve', meta: 'owner authority', note: 'It joins long-term memory only when the owner approves.' },
  { title: 'Supersede', meta: 'memory correction', note: 'A correction replaces the earlier record and keeps the link to it.' },
  { title: 'Forget', meta: 'intentional forgetting', note: 'A memory is removed on purpose, not lost by accident.' },
  { title: 'Migrate', meta: 'model / runtime change', note: 'The runtime is replaced. The identity thread and canonical memories are not.' },
];

// One plain sentence per stage; stage names and tooling come from the case-study data.
const CLOUD_NOTES = [
  'Infrastructure is declared as code, not built by hand.',
  'Live state is pulled back to what Git declares.',
  'Clusters are joined into one service network.',
  'Unhealthy nodes are drained and replaced.',
];
const SECURITY_NOTES = [
  'Record where the artifact came from.',
  'Bind the artifact to a signature anyone can verify.',
  'List what is inside and triage known vulnerabilities.',
  'Only what can prove its whole chain is admitted.',
];

const BEAT_MS = 1400;

export const Services: React.FC<ServicesProps> = ({ onNavigate }) => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: '-5% 0px -5% 0px' });

  // Conductor: one beat at a time, each instrument advancing on its own beat.
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setBeat((b) => b + 1), BEAT_MS);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const cloud = WORK_CASE_STUDIES.find((s) => s.id === 'case-cloud-platform');
  const security = WORK_CASE_STUDIES.find((s) => s.id === 'case-devsecops');
  const stepsFrom = (study: typeof cloud, notes: string[]): InstrumentStep[] =>
    (study?.blueprint.stages ?? []).map((s, i) => ({ title: s.title, meta: s.meta, note: notes[i] ?? '' }));

  const open = (page: 'research' | 'work', fragment?: string) => (e: React.MouseEvent) => {
    if (!onNavigate) return;
    e.preventDefault();
    // Keep the fragment so the work page can scroll to that study on arrival.
    if (fragment) window.history.pushState({}, '', `${toPath(page)}#${fragment}`);
    onNavigate(page);
  };

  return (
    <section
      ref={sectionRef}
      id="what-we-do"
      className="relative w-full py-28 sm:py-36 md:py-40 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20"
    >
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Section Header */}
        <div className="text-center flex flex-col items-center max-w-[760px] mx-auto">
          <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
            WHAT I WORK ON
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.08] max-w-[720px]">
            Engineering systems.
            <br className="hidden sm:inline" />
            Researching what comes next.
          </h2>
          <p className="mt-4 text-neutral-400 text-sm sm:text-base font-normal max-w-lg leading-relaxed">
            My work spans AI-systems research, cloud and platform engineering, and security.
          </p>
          <p className="mt-5 inline-flex items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
            <span aria-hidden="true" className="w-6 h-px bg-white/25" />
            Three working diagrams. Press any stage to step through it.
            <span aria-hidden="true" className="w-6 h-px bg-white/25" />
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 xl:gap-7 mt-14 sm:mt-16">
          <InstrumentCard
            id="discipline-card-1"
            index="01"
            discipline="Research"
            kind="Research model"
            title="Persistent AI Systems"
            description="Independent research through LILITH OS, a private experimental platform for persistent AI companions: identity and continuity, owner-approved memory, correction and forgetting, and governed behaviour over time."
            footnote="An abstract model of the research questions. The repository and all owner memories stay private."
            linkLabel="Explore research"
            href={toPath('research')}
            onOpen={open('research')}
            steps={LILITH_STEPS}
            slot={0}
            slots={3}
            beat={beat}
            initialStep={0}
            restStep={2}
            Stage={ThreadStage}
          />
          <InstrumentCard
            id="discipline-card-2"
            index="02"
            discipline="Engineering"
            kind={cloud?.typeBadge.toLowerCase() ?? 'reference architecture'}
            title="Cloud & Platform Engineering"
            description="Reliable infrastructure, CI/CD, automation, Kubernetes, observability, and cloud architecture."
            footnote={`${cloud?.code ?? 'SYS-01'} reference design. Not a client deployment, and no metrics are shown.`}
            linkLabel="View the architecture"
            href={`${toPath('work')}#${cloud?.id ?? ''}`}
            onOpen={open('work', cloud?.id)}
            steps={stepsFrom(cloud, CLOUD_NOTES)}
            slot={1}
            slots={3}
            beat={beat}
            initialStep={1}
            restStep={1}
            Stage={LoopStage}
          />
          <InstrumentCard
            id="discipline-card-3"
            index="03"
            discipline="Security"
            kind={security?.typeBadge.toLowerCase() ?? 'engineering pattern'}
            title="DevSecOps & Security"
            description="Secure software delivery, application and infrastructure security, vulnerability assessment and remediation, and continuous verification with an audit trail."
            footnote={`${security?.code ?? 'SYS-02'} engineering pattern. No live findings or certifications are shown.`}
            linkLabel="See the pattern"
            href={`${toPath('work')}#${security?.id ?? ''}`}
            onOpen={open('work', security?.id)}
            steps={stepsFrom(security, SECURITY_NOTES)}
            slot={2}
            slots={3}
            beat={beat}
            initialStep={0}
            restStep={3}
            Stage={GateStage}
          />
        </div>
      </div>
    </section>
  );
};
