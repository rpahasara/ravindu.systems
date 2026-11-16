import React from 'react';
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, Shield, Share2, Check, Mail } from 'lucide-react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { ESSAYS, RESEARCH_THREADS, EssayArticle, ResearchThread, FurtherReading } from '../data/siteData';
import { PROFILE } from '../data/profile';
import { InvestigationLens } from '../components/InvestigationLens';
import { toPath } from '../lib/routes';
import { slugify } from '../lib/slug';
import { ReadingRail } from '../components/ReadingRail';


const textOf = (children: React.ReactNode): string =>
  React.Children.toArray(children)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
    .join('');

// Section headings used for in-article navigation. Essays use ### for sections.
const extractSections = (markdown: string) =>
  Array.from(markdown.matchAll(/^###\s+(.+)$/gm)).map((m) => ({
    title: m[1].trim(),
    id: slugify(m[1].trim()),
  }));

// Scroll to a section without a full hash navigation (which would fire popstate and
// re-run the router), then move focus there so keyboard/screen-reader users follow.
const goToSection = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(window.history.state, '', `#${id}`);
  el.focus({ preventScroll: true });
};

// Restrained flow connector: a downward arrow when the figure stacks (mobile),
// a rightward arrow when it runs horizontally (desktop). Purely decorative.
const FlowArrow: React.FC = () => (
  <div className="flex items-center justify-center shrink-0" aria-hidden="true">
    <ArrowDown size={16} className="lg:hidden text-white/30" />
    <ArrowRight size={16} className="hidden lg:block text-white/30" />
  </div>
);

const AUTHORITY_NODES = [
  { step: 'STEP 01', title: 'PLANNER', desc: 'proposes action + expected delta' },
  { step: 'STEP 02', title: 'POLICY', desc: 'validates privileges & invariants' },
  { step: 'STEP 03', title: 'RUNNER', desc: 'executes primitive I/O in sandbox' },
  { step: 'STEP 04', title: 'VERIFIER', desc: 'independent probe tests target state' },
];

// FIG 2.0, Authority separation flow (replaces the conceptual ASCII pipeline)
const AuthoritySeparationFigure: React.FC<{ label?: string }> = ({ label = 'FIG 1.0' }) => (
  <figure className="my-2">
    <figcaption className="text-[11px] font-mono text-neutral-400 tracking-wider pb-3">
      {label} // AUTHORITY SEPARATION
    </figcaption>
    <div className="rounded-2xl border border-white/10 bg-[#09090c] p-4 sm:p-6">
      <div role="list" aria-label="Authority separation, in order" className="flex flex-col lg:flex-row lg:items-stretch gap-3 lg:gap-2">
        {AUTHORITY_NODES.map((n, i) => (
          <React.Fragment key={n.title}>
            <div role="listitem" className="flex-1 rounded-xl border border-white/12 bg-white/[0.02] p-4">
              <div className="text-[10px] font-mono text-neutral-500">{n.step}</div>
              <div className="text-sm font-semibold text-white tracking-tight mt-1">{n.title}</div>
              <div className="text-[11px] sm:text-xs text-neutral-400 leading-relaxed mt-1">{n.desc}</div>
            </div>
            {i < AUTHORITY_NODES.length - 1 && <FlowArrow />}
          </React.Fragment>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] font-mono">
        <div className="text-neutral-400">
          <span className="text-neutral-500">CONTRACT:</span> P(Action | Policy) == 1.0
        </div>
        <div className="text-neutral-400">
          <span className="text-emerald-400">EVIDENCE:</span> Sensor-proven ground truth
        </div>
      </div>
    </div>
  </figure>
);

const EPISTEMIC_LANES = [
  {
    label: 'OBSERVATION',
    source: 'Raw Dialogue Trace',
    gate: 'Epistemic Filter',
    state: 'Untrusted Observation',
    stateAccent: false,
  },
  {
    label: 'GROUND TRUTH',
    source: 'Tool Mutation I/O',
    gate: 'Independent Observer',
    state: 'Signed Fact',
    stateAccent: true,
  },
  {
    label: 'INFERENCE',
    source: 'Model Synthesis',
    gate: 'Decay & Drift Guard',
    state: 'Hypothesis',
    stateAccent: false,
  },
];

const EpistemicCell: React.FC<{ tag: string; text: string; accent?: boolean }> = ({ tag, text, accent }) => (
  <div className="flex-1 rounded-xl border border-white/12 bg-white/[0.02] p-3.5">
    <div className="text-[9px] font-mono uppercase tracking-wider text-neutral-500">{tag}</div>
    <div className={`text-xs sm:text-sm font-medium mt-1 ${accent ? 'text-emerald-400' : 'text-white'}`}>{text}</div>
  </div>
);

// FIG 3.0, Epistemic classification (replaces the conceptual ASCII lanes)
const EpistemicClassificationFigure: React.FC<{ label?: string }> = ({ label = 'FIG 1.0' }) => (
  <figure className="my-2">
    <figcaption className="text-[11px] font-mono text-neutral-400 tracking-wider pb-3">
      {label} // EPISTEMIC CLASSIFICATION
    </figcaption>
    <div className="rounded-2xl border border-white/10 bg-[#09090c] p-4 sm:p-6 flex flex-col gap-5">
      {EPISTEMIC_LANES.map((lane) => (
        <div key={lane.label}>
          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 mb-2">{lane.label}</div>
          <div className="flex flex-col sm:flex-row sm:items-stretch gap-2">
            <EpistemicCell tag="Source" text={lane.source} />
            <FlowArrow />
            <EpistemicCell tag="Gate" text={lane.gate} />
            <FlowArrow />
            <EpistemicCell tag="State" text={lane.state} accent={lane.stateAccent} />
          </div>
        </div>
      ))}
    </div>
  </figure>
);

// Semantic Markdown → article typography. react-markdown renders no raw HTML by
// default, so this is XSS-safe. Each element reuses the approved reading styles.
const markdownComponents: Components = {
  h1: ({ children }) => (
    <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight pt-8 pb-2 border-b border-white/[0.08]">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight pt-8 pb-2 border-b border-white/[0.08]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      id={slugify(textOf(children))}
      tabIndex={-1}
      className="scroll-mt-32 focus:outline-none text-2xl sm:text-3xl font-bold text-white tracking-tight pt-8 pb-2 border-b border-white/[0.08]"
    >
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-lg sm:text-xl font-semibold text-white tracking-tight pt-6">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="leading-[1.8] sm:leading-[1.85] text-neutral-300">{children}</p>
  ),
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  },
  ul: ({ children }) => (
    <ul className="list-disc pl-5 space-y-3 marker:text-neutral-500">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 space-y-6 marker:text-neutral-500 marker:font-mono">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="text-neutral-300 leading-[1.75] pl-1.5">{children}</li>
  ),
  hr: () => <hr className="border-white/10 my-10" />,
  pre: ({ children }) => {
    // Conceptual research-flow fences (```authority-flow / ```epistemic-flow) are
    // rendered as native responsive figures. Genuine code fences stay as code.
    const child = React.Children.toArray(children)[0] as
      | React.ReactElement<{ className?: string }>
      | undefined;
    const cls = child?.props?.className || '';
    if (cls.includes('language-authority-flow')) return <AuthoritySeparationFigure />;
    if (cls.includes('language-epistemic-flow')) return <EpistemicClassificationFigure />;
    return (
      <pre className="p-5 sm:p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] font-mono text-xs sm:text-sm text-neutral-300 overflow-x-auto my-6 leading-relaxed">
        {children}
      </pre>
    );
  },
  code: ({ children }) => {
    const isBlock = String(children).includes('\n');
    return isBlock ? (
      <code className="font-mono">{children}</code>
    ) : (
      <code className="font-mono text-[0.9em] px-1.5 py-0.5 rounded bg-white/[0.08] text-neutral-200">
        {children}
      </code>
    );
  },
};

interface ArticleReaderProps {
  articleId?: string;
  threadId?: string;
  onBack: () => void;
  onNavigateThread?: (threadId: string) => void;
  onNavigateEssay?: (essayId: string) => void;
}

export const ArticleReader: React.FC<ArticleReaderProps> = ({
  articleId,
  threadId,
  onBack,
  onNavigateThread,
  onNavigateEssay,
}) => {
  const [copied, setCopied] = React.useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = React.useState(false);

  // Detect touch / coarse-pointer devices so the hover-only "magnify" affordance and
  // its instruction are suppressed on mobile.
  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Find essay or thread
  const essay: EssayArticle | undefined = ESSAYS.find((e) => e.id === articleId || e.slug === articleId);
  const thread: ResearchThread | undefined = RESEARCH_THREADS.find((t) => t.id === threadId);

  // Deep links to a section (#heading-id) on first load: content renders after the
  // lazy chunk, so the browser's native fragment scroll has already been missed.
  React.useEffect(() => {
    const id = window.location.hash.replace(/^#/, '');
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, [articleId, threadId]);

  const isThread = !essay && !!thread;
  // Data is synchronous/local, so an unresolved id is genuinely nonexistent content,
  // not a pending load. Distinguish that here so the reader can show a clean fallback.
  const notFound = !essay && !thread;
  const isThreadRoute = threadId !== undefined;

  const title = essay ? essay.title : thread ? thread.title : 'Technical Note';
  const subtitle = essay ? essay.subtitle : thread ? thread.coreQuestion : '';
  const status = essay ? essay.status : thread ? thread.status : 'Draft';
  const categoryBadge = essay?.categoryBadge || (thread ? `RESEARCH THREAD // ${thread.code}` : 'TECHNICAL PUBLICATION');

  const handleShare = async () => {
    const url = window.location.href;
    // Prefer the native share sheet where available (mobile / supporting browsers).
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
      } catch {
        /* user dismissed the share sheet, no fallback needed */
      }
      return;
    }
    // Otherwise copy the canonical URL to the clipboard with a small success state.
    try {
      await navigator.clipboard?.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable, fail silently */
    }
  };

  // Clean, in-language fallback for an id that resolves to no published content
  // (e.g. direct entry to /research/threads/<invalid-id>). Not a loading state.
  if (notFound) {
    const backHref = isThreadRoute ? toPath('research') : toPath('writing');
    const kind = isThreadRoute ? 'Thread' : 'Article';
    const dest = isThreadRoute ? 'Research' : 'Writing';
    return (
      <div className="w-full min-h-screen bg-black text-white pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-24 sm:pb-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-6 mb-10">
            <a
              href={backHref}
              onClick={(e) => {
                e.preventDefault();
                onBack();
              }}
              className="group flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer no-underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
              <span>Return to Overview</span>
            </a>
            <span className="text-[11px] font-mono uppercase tracking-widest px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-neutral-300">
              {isThreadRoute ? 'RESEARCH THREAD' : 'PUBLICATION'}
            </span>
          </div>

          <header className="mb-8">
            <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-neutral-400 uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" />
              <span>Not found</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              {kind} not found
            </h1>
            <p className="mt-5 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl font-normal">
              This {kind.toLowerCase()} doesn’t exist or hasn’t been published yet.
            </p>
          </header>

          <a
            href={backHref}
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="glass-pill-btn px-4 py-2 rounded-xl text-xs font-medium text-white no-underline inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <ArrowLeft size={14} />
            <span>Back to {dest}</span>
          </a>
        </div>
      </div>
    );
  }

  // Related content, resolved from the existing data model only.
  const linkedThread = essay?.linkedThreadId
    ? RESEARCH_THREADS.find((t) => t.id === essay.linkedThreadId)
    : undefined;
  const linkedEssay = thread?.linkedEssayId
    ? ESSAYS.find((e) => e.id === thread.linkedEssayId)
    : undefined;
  const moreEssays = ESSAYS.filter(
    (e) => e.status === 'Published' && e.id !== essay?.id && e.id !== linkedEssay?.id,
  ).slice(0, 2);
  const furtherReading: FurtherReading[] = essay?.furtherReading ?? [];
  const sections = essay ? extractSections(essay.contentMarkdown) : [];

  // Topical lead figure for research threads only. Essays carry their own inline
  // figures, so the generic schematic is no longer repeated on every page.
  const threadFigure: 'probe' | 'epistemic' | null =
    thread?.id === 'thread-02' || thread?.id === 'thread-03'
      ? 'probe'
      : thread?.id === 'thread-01'
      ? 'epistemic'
      : null;

  const metaItems: { label: string; value: React.ReactNode }[] = essay
    ? [
        { label: 'Published', value: essay.date },
        { label: 'Reading time', value: essay.readTime },
        { label: 'Format', value: 'Technical note' },
        {
          label: 'Research thread',
          value: linkedThread ? (
            <a
              href={toPath('thread', linkedThread.id)}
              onClick={(e) => {
                e.preventDefault();
                onNavigateThread?.(linkedThread.id);
              }}
              className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white"
            >
              {linkedThread.code} · {linkedThread.title}
            </a>
          ) : (
            '—'
          ),
        },
      ]
    : thread
    ? [
        { label: 'Thread', value: thread.code },
        { label: 'Status', value: thread.status },
        { label: 'Format', value: 'Research brief' },
        {
          label: 'Linked note',
          value: linkedEssay ? (
            <a
              href={toPath('article', linkedEssay.slug)}
              onClick={(e) => {
                e.preventDefault();
                onNavigateEssay?.(linkedEssay.id);
              }}
              className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white"
            >
              {linkedEssay.title}
            </a>
          ) : (
            '—'
          ),
        },
      ]
    : [];

  return (
    <div className="w-full min-h-screen bg-black text-white pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-24 sm:pb-32 px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="max-w-4xl mx-auto">
        {/* Navigation back link */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-6 mb-10">
          <a
            href={isThreadRoute ? toPath('research') : toPath('writing')}
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="group flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer no-underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 shrink-0"
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>{isThreadRoute ? 'All research' : 'All writing'}</span>
          </a>

          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-widest px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-neutral-300 truncate">
              {categoryBadge}
            </span>
            <button
              type="button"
              onClick={handleShare}
              title="Share or copy link"
              aria-label={copied ? 'Link copied to clipboard' : 'Share or copy link to this page'}
              className="p-2.5 rounded-lg border border-white/10 text-neutral-400 hover:text-white glint hover:border-white/20 transition-all cursor-pointer shrink-0"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
            </button>
          </div>
        </div>

        <ReadingRail targetId="article-body" sections={sections} onSelect={goToSection} />

        <article id="article-body" aria-labelledby="article-title">
          {/* Article Header */}
          <header className="mb-12">
            <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-neutral-400 uppercase mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="sm:hidden">{categoryBadge} · </span>
              <span className="text-emerald-400">{status}</span>
            </div>

            <h1
              id="article-title"
              data-vt-title
              className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-bold tracking-tight text-white leading-[1.12]"
            >
              {title}
            </h1>

            <p className="mt-5 text-base sm:text-lg md:text-xl text-neutral-300 leading-relaxed max-w-3xl font-normal">
              {subtitle}
            </p>

            {/* Publication metadata */}
            {metaItems.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 py-5 border-y border-white/[0.08]">
                {metaItems.map((m) => (
                  <div key={m.label} className="min-w-0">
                    <dt className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                      {m.label}
                    </dt>
                    <dd className="mt-1 text-sm text-neutral-200 break-words">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Abstract / Scope Callout Card */}
            {essay && (
              <div className="mt-8 p-6 sm:p-7 rounded-2xl border border-white/10 bg-gradient-to-b from-[#121216] to-[#0a0a0d]">
                <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-neutral-400 uppercase mb-2.5">
                  <Shield size={13} className="text-white/70" aria-hidden="true" />
                  <span>Abstract</span>
                </div>
                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">{essay.abstract}</p>
              </div>
            )}
          </header>

          {/* Topical lead figure (threads only) */}
          {threadFigure === 'probe' && (
            <div className="my-12 lg:-mx-10">
              <figure className="p-4 sm:p-5 rounded-2xl border border-white/10 bg-[#09090c]">
                <figcaption className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.06] text-[11px] font-mono text-neutral-400">
                  <span>FIG 1.0 // STRUCTURAL INVARIANT PROBE</span>
                  {!isCoarsePointer && (
                    <span className="hidden sm:inline text-neutral-400" aria-hidden="true">
                      HOVER TO MAGNIFY
                    </span>
                  )}
                </figcaption>

                <InvestigationLens label="INSPECT SCHEMATIC · 1.3X">
                  <div className="w-full sm:aspect-[16/7] min-h-[240px] bg-black/80 rounded-xl border border-white/[0.06] p-4 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-mono text-neutral-400">
                      <span>INPUT: UNTRUSTED PROPOSAL</span>
                      <span className="text-white">BOUNDARY: DETERMINISTIC POLICY</span>
                      <span>OUTPUT: VERIFIED DELTA</span>
                    </div>

                    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-auto list-none p-0">
                      {[
                        { t: 'Planner Proposal', m: 'Untrusted Tokens', a: false },
                        { t: 'Policy Interceptor', m: 'Deterministic Rules', a: true },
                        { t: 'Sandboxed Runner', m: 'Isolated OS Namespace', a: false },
                        { t: 'Observer Verifier', m: 'Delta Telemetry Probe', a: true },
                      ].map((s, i) => (
                        <li
                          key={s.t}
                          className={`p-3.5 rounded-xl border text-center ${
                            s.a ? 'border-white/20 bg-white/[0.06]' : 'border-white/10 bg-white/[0.03]'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-neutral-400">STAGE 0{i + 1}</div>
                          <div className="text-xs sm:text-sm font-semibold text-white mt-1">{s.t}</div>
                          <div className={`text-[9px] font-mono mt-1 ${s.a ? 'text-emerald-400' : 'text-neutral-400'}`}>
                            {s.m}
                          </div>
                        </li>
                      ))}
                    </ol>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] font-mono text-neutral-400 pt-2.5 border-t border-white/[0.06]">
                      <span>CONTRACT: P(Action | Policy) == 1.0</span>
                      <span>EVIDENCE: SENSOR-PROVEN GROUND TRUTH</span>
                    </div>
                  </div>
                </InvestigationLens>
              </figure>
            </div>
          )}
          {threadFigure === 'epistemic' && (
            <div className="my-12">
              <EpistemicClassificationFigure />
            </div>
          )}

          {/* Long-form body - comfortable reading measure */}
          <div className="max-w-[720px] mx-auto">
            {/* In-article section navigation (only when there is enough structure) */}
            {sections.length >= 3 && (
              <nav
                aria-label="On this page"
                className="mb-10 p-5 rounded-2xl border border-white/10 bg-[#0b0b0e]"
              >
                <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-3">
                  On this page
                </div>
                <ol className="space-y-1">
                  {sections.map((s, i) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          goToSection(s.id);
                        }}
                        className="flex gap-3 py-1.5 text-sm text-neutral-300 hover:text-white transition-colors no-underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                      >
                        <span className="font-mono text-xs text-neutral-500 pt-0.5">0{i + 1}</span>
                        <span>{s.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="text-neutral-300 text-[17px] sm:text-[18px] leading-[1.8] sm:leading-[1.85] space-y-6">
              {essay ? (
                <div className="space-y-6">
                  <ReactMarkdown components={markdownComponents}>{essay.contentMarkdown}</ReactMarkdown>
                </div>
              ) : thread ? (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight pb-2 border-b border-white/[0.08]">
                      Core Question
                    </h2>
                    <p className="text-neutral-300 leading-[1.8] mt-3">{thread.coreQuestion}</p>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight pb-2 border-b border-white/[0.08]">
                      Research Hypothesis
                    </h2>
                    <p className="text-neutral-300 leading-[1.8] mt-3">{thread.hypothesis}</p>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight pb-2 border-b border-white/[0.08]">
                      Active Architectural Focus
                    </h2>
                    <p className="text-neutral-300 leading-[1.8] mt-3">{thread.description}</p>
                  </div>

                  <div className="p-6 rounded-2xl border border-white/15 bg-white/[0.03] my-8">
                    <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                      Verification Principle
                    </h2>
                    <p className="text-base font-medium text-white leading-relaxed">{thread.verificationPrinciple}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </article>

        {/* Related research, further reading, and next reads */}
        <div className="max-w-[720px] mx-auto mt-16 space-y-12">
          {(linkedThread || linkedEssay) && (
            <section aria-labelledby="related-heading">
              <h2
                id="related-heading"
                className="text-[11px] font-mono uppercase tracking-widest text-neutral-400 mb-4"
              >
                {essay ? 'Related research thread' : 'Linked technical note'}
              </h2>
              {linkedThread && (
                <a
                  href={toPath('thread', linkedThread.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateThread?.(linkedThread.id);
                  }}
                  className="group block p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] glint hover:border-white/25 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <div className="flex items-center justify-between gap-3 text-xs font-mono text-neutral-400">
                    <span>
                      {linkedThread.code} · {linkedThread.status}
                    </span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </div>
                  <div className="mt-2 text-lg font-bold text-white tracking-tight"><span data-morph className="inline-block">{linkedThread.title}</span></div>
                  <p className="mt-1.5 text-sm text-neutral-400 leading-relaxed">{linkedThread.coreQuestion}</p>
                </a>
              )}
              {linkedEssay && (
                <a
                  href={toPath('article', linkedEssay.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateEssay?.(linkedEssay.id);
                  }}
                  className="group block p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] glint hover:border-white/25 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <div className="flex items-center justify-between gap-3 text-xs font-mono text-neutral-400">
                    <span>
                      Technical note · {linkedEssay.readTime}
                    </span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </div>
                  <div className="mt-2 text-lg font-bold text-white tracking-tight"><span data-morph className="inline-block">{linkedEssay.title}</span></div>
                  <p className="mt-1.5 text-sm text-neutral-400 leading-relaxed">{linkedEssay.subtitle}</p>
                </a>
              )}
            </section>
          )}

          {furtherReading.length > 0 && (
            <section aria-labelledby="further-reading-heading">
              <h2
                id="further-reading-heading"
                className="text-[11px] font-mono uppercase tracking-widest text-neutral-400 mb-1"
              >
                Further reading
              </h2>
              <p className="text-xs text-neutral-500 mb-4">
                Public background material on the same problem space. Not sources quoted in this note.
              </p>
              <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {furtherReading.map((r) => (
                  <li key={r.url}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-4 py-3.5 no-underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                    >
                      <span>
                        <span className="block text-sm text-neutral-200 group-hover:text-white transition-colors">
                          {r.title}
                        </span>
                        <span className="block mt-0.5 text-xs font-mono text-neutral-500">{r.source}</span>
                      </span>
                      <ArrowUpRight size={14} className="mt-1 shrink-0 text-neutral-500 group-hover:text-white" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {moreEssays.length > 0 && (
            <section aria-labelledby="more-writing-heading">
              <h2
                id="more-writing-heading"
                className="text-[11px] font-mono uppercase tracking-widest text-neutral-400 mb-4"
              >
                More technical notes
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {moreEssays.map((e) => (
                  <a
                    key={e.id}
                    href={toPath('article', e.slug)}
                    onClick={(ev) => {
                      ev.preventDefault();
                      onNavigateEssay?.(e.id);
                    }}
                    className="group block p-5 rounded-2xl border border-white/10 bg-[#0c0c0f] glint hover:border-white/25 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <div className="text-xs font-mono text-neutral-500">
                      {e.date} · {e.readTime}
                    </div>
                    <div className="mt-2 text-base font-bold text-white tracking-tight group-hover:text-neutral-200">
                      <span data-morph className="inline-block">{e.title}</span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Author sign-off with a real contact route for questions and corrections */}
          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-neutral-400">
            <div>
              <span className="text-white font-medium">{PROFILE.name.toUpperCase()}</span> · INDEPENDENT R&amp;D ·{' '}
              {PROFILE.location.toUpperCase()}
            </div>
            <a
              href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`Re: ${title}`)}`}
              className="inline-flex items-center gap-2 text-neutral-300 hover:text-white no-underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <Mail size={13} aria-hidden="true" />
              <span>Questions or corrections</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
