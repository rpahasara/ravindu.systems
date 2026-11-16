import React from 'react';
import type { StageProps } from './InstrumentCard';

// LINE — Persistent AI Systems (LILITH OS research themes).
//
// One unbroken identity thread runs left to right through time. Canonical memories
// sit on the thread; ordinary memories branch off it. The five states are the
// questions the research asks, drawn as a governed, versioned record:
//   0 Propose    a candidate memory waits outside, behind the owner gate
//   1 Approve    the owner opens the gate; the candidate joins long-term memory
//   2 Supersede  a correction replaces an earlier record and keeps the link to it
//   3 Forget     a memory is removed on purpose; only an empty marker remains
//   4 Migrate    the runtime behind everything is replaced; the thread is untouched
// The picture is a pure function of the step, so any state can be shown directly.
// It is an abstract model: no real memories, metrics or private system details.

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const T = (props: string, ms = 700) => props.split(',').map((p) => `${p.trim()} ${ms}ms ${EASE}`).join(', ');

const FOCUS = [
  { x: 318, y: 128 }, // the candidate
  { x: 300, y: 177 }, // the owner gate
  { x: 242, y: 98 }, // the correction
  { x: 150, y: 268 }, // where the forgotten memory was
  { x: 372, y: 200 }, // the present
];

const CSS = `
  .th-pulse{stroke-dasharray:18 344;animation:th-pulse 4.2s linear infinite}
  @keyframes th-pulse{from{stroke-dashoffset:18}to{stroke-dashoffset:-344}}
  .th-breathe{transform-box:fill-box;transform-origin:center;animation:signal-breathe 3.4s ease-in-out infinite}
  .th-rot{transform-box:fill-box;transform-origin:center;animation:th-rot 14s linear infinite}
  @keyframes th-rot{to{transform:rotate(360deg)}}
  .th-wave{stroke-dasharray:24 100;animation:th-wave 1.7s cubic-bezier(.45,0,.2,1) forwards}
  @keyframes th-wave{from{stroke-dashoffset:24;opacity:1}85%{opacity:1}to{stroke-dashoffset:-100;opacity:0}}
  .th-node{transform-box:fill-box;transform-origin:center}
  .th-paused .th-pulse,.th-paused .th-breathe,.th-paused .th-rot{animation-play-state:paused}
  .th-drift{animation:th-drift 3.2s linear infinite}
  @keyframes th-drift{to{background-position:11px 0}}
  .th-seam{animation:th-seam 1.5s ease-out forwards}
  @keyframes th-seam{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
  @media (prefers-reduced-motion:reduce){
    .th-pulse,.th-breathe,.th-rot,.th-drift{animation:none}
    .th-pulse{opacity:0}
    .th-wave{animation:none;opacity:0}
    .th-seam{animation:none;opacity:0}
  }
`;

const Memory: React.FC<{ x: number; y: number; style?: React.CSSProperties }> = ({ x, y, style }) => (
  <g className="th-node" style={style}>
    <circle cx={x} cy={y} r="7.5" fill="#0a0a0c" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" />
    <circle cx={x} cy={y} r="2.4" fill="#fff" />
  </g>
);

const label = (size = 10): React.SVGProps<SVGTextElement> => ({
  fontFamily: MONO,
  fontSize: size,
  letterSpacing: 1.6,
  fill: 'rgba(255,255,255,0.5)',
});

export const ThreadStage: React.FC<StageProps> = ({ active, running }) => {
  const approved = active >= 1;
  const superseded = active >= 2;
  const forgotten = active >= 3;
  const migrated = active >= 4;
  const focus = FOCUS[active] ?? FOCUS[0];

  return (
    <>
      <style>{CSS}</style>

      {/* Runtime A: the substrate everything currently runs on */}
      <div
        aria-hidden="true"
        className={running ? 'absolute inset-0 stage-far th-drift' : 'absolute inset-0 stage-far'}
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 11px)',
        }}
      />
      {/* Runtime B wipes across from the right when the runtime is replaced. Clipped and
          translated rather than resized, so the wipe never changes layout. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black overflow-hidden"
        style={{
          clipPath: migrated ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)',
          transition: `clip-path 1400ms ${EASE}`,
        }}
      >
        <div
          className="absolute inset-0 stage-far"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1.5px)',
            backgroundSize: '13px 13px',
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          transform: migrated ? 'translateX(0)' : 'translateX(100%)',
          transition: `transform 1400ms ${EASE}`,
        }}
      >
        {migrated && <div className="th-seam absolute inset-y-0 left-0 w-px bg-white/70" />}
      </div>
      {/* Atmosphere: darkness at the edges, a little light around the present */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 45% at 86% 50%, rgba(255,255,255,0.09), transparent 70%), radial-gradient(120% 90% at 50% 50%, transparent 40%, rgba(0,0,0,0.85) 100%)',
        }}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 400 320"
        preserveAspectRatio="xMidYMid meet"
        className={`absolute inset-0 w-full h-full ${running ? '' : 'th-paused'}`}
        fill="none"
      >
        {/* Runtime tag */}
        <text x="24" y="32" {...label()} style={{ opacity: migrated ? 0 : 1, transition: T('opacity', 500) }}>
          RUNTIME · A
        </text>
        <text
          x="24"
          y="32"
          {...label()}
          fill="var(--signal)"
          style={{ opacity: migrated ? 1 : 0, transition: T('opacity', 900) }}
        >
          RUNTIME · B — THREAD INTACT
        </text>

        <g transform="translate(0 -40)">
        {/* Stems: how memories attach to the thread */}
        <path d="M104 200 C104 168 110 150 122 141" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
        <path d="M188 200 C188 160 194 140 204 128" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
        <path d="M246 200 C246 236 252 258 260 270" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
        <path
          d="M132 200 C132 232 138 250 148 262"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.2"
          pathLength={1}
          strokeDasharray="1"
          style={{ strokeDashoffset: forgotten ? 1 : 0, transition: T('stroke-dashoffset', 900) }}
        />
        {/* Candidate: reaches the gate, and passes it only once approved */}
        <path
          d="M300 170 C300 152 305 140 313 133"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1.2"
          strokeDasharray={approved ? '0' : '3 4'}
        />
        <path
          d="M300 183 V200"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="1.2"
          pathLength={1}
          strokeDasharray="1"
          style={{ strokeDashoffset: approved ? 0 : 1, transition: T('stroke-dashoffset', 700) }}
        />

        {/* The identity thread, with a soft halo so it reads as a presence, not a rule */}
        <path
          d="M28 200 H372"
          stroke="#fff"
          strokeWidth="34"
          strokeLinecap="round"
          style={{ opacity: 0.055, filter: 'blur(9px)' }}
        />
        <path
          d="M28 200 H372"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.5))' }}
        />
        <path className="th-pulse" d="M28 200 H372" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
        {migrated && (
          <path
            className="th-wave"
            d="M28 200 H372"
            pathLength={100}
            stroke="var(--signal)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}

        {/* Identity anchor, canonical memories on the thread, and the present */}
        <rect x="19" y="191" width="18" height="18" transform="rotate(45 28 200)" fill="#fff" />
        {[96, 168, 236].map((x) => (
          <rect
            key={x}
            x={x - 6}
            y={194}
            width="12"
            height="12"
            transform={`rotate(45 ${x} 200)`}
            fill="#050506"
            stroke="#fff"
            strokeWidth="1.6"
          />
        ))}
        <circle className="th-breathe" cx="372" cy="200" r="10" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        <circle cx="372" cy="200" r="4.5" fill="#fff" />

        {/* Ordinary memories */}
        <Memory x={124} y={136} />
        <Memory x={262} y={276} />

        {/* Superseded: the earlier record stays visible but struck, linked from its correction */}
        <g style={{ opacity: superseded ? 0.38 : 1, transition: T('opacity') }}>
          <Memory x={206} y={122} />
        </g>
        <path
          d="M198 130 L214 114"
          stroke="#fff"
          strokeWidth="1.4"
          style={{ opacity: superseded ? 0.9 : 0, transition: T('opacity') }}
        />
        <g style={{ opacity: superseded ? 1 : 0, transition: T('opacity') }}>
          <path d="M234 102 L217 113" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
          <path d="M222.5 106.5 L217 113 L225.5 113.2" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
        </g>
        <Memory
          x={242}
          y={98}
          style={{
            opacity: superseded ? 1 : 0,
            transform: superseded ? 'scale(1)' : 'scale(0.2)',
            transition: T('opacity, transform'),
          }}
        />

        {/* Forgotten: removed on purpose; an empty marker shows something was here */}
        <circle
          cx="150"
          cy="268"
          r="6.5"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1"
          strokeDasharray="1.5 3"
          style={{ opacity: forgotten ? 1 : 0, transition: T('opacity', 900) }}
        />
        <Memory
          x={150}
          y={268}
          style={{
            opacity: forgotten ? 0 : 1,
            transform: forgotten ? 'scale(0.2)' : 'scale(1)',
            transition: T('opacity, transform', 900),
          }}
        />

        {/* Candidate memory */}
        <circle
          cx="318"
          cy="128"
          r="7"
          fill="#0a0a0c"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.4"
          strokeDasharray={approved ? '0' : '3 3'}
        />
        <circle cx="318" cy="128" r="2" fill="#fff" style={{ opacity: approved ? 1 : 0, transition: T('opacity') }} />

        {/* Owner gate: closed bar that parts when the owner approves */}
        <g
          stroke={active === 1 ? 'var(--signal)' : 'rgba(255,255,255,0.75)'}
          strokeWidth="2"
          strokeLinecap="round"
          style={{ transition: 'stroke 500ms ease' }}
        >
          <path
            d="M289 177 H299.5"
            style={{ transform: approved ? 'translateX(-6px)' : 'none', transition: T('transform') }}
          />
          <path
            d="M300.5 177 H311"
            style={{ transform: approved ? 'translateX(6px)' : 'none', transition: T('transform') }}
          />
        </g>
        <text
          x="322"
          y="180.5"
          {...label(9.5)}
          style={{ opacity: active <= 1 ? 1 : 0.35, transition: T('opacity') }}
          fill={active === 1 ? 'var(--signal)' : 'rgba(255,255,255,0.5)'}
        >
          OWNER GATE
        </text>

        {/* Attention ring glides to wherever the change is happening */}
        <g style={{ transform: `translate(${focus.x}px, ${focus.y}px)`, transition: T('transform', 900) }}>
          <circle className="th-rot" r="17" stroke="rgba(255,255,255,0.6)" strokeWidth="1" strokeDasharray="2 4.5" />
        </g>

        <text x="46" y="223" {...label(9.5)}>
          IDENTITY THREAD
        </text>
        <text x="372" y="226" textAnchor="middle" {...label(9.5)}>
          NOW
        </text>

        </g>

        {/* Legend */}
        <g transform="translate(24 304)">
          <rect x="-4" y="-8" width="8" height="8" transform="rotate(45 0 -4)" fill="#050506" stroke="#fff" strokeWidth="1.3" />
          <text x="12" y="-1" {...label(9.5)}>
            CANONICAL
          </text>
          <circle cx="112" cy="-4" r="4.5" fill="#0a0a0c" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
          <text x="123" y="-1" {...label(9.5)}>
            MEMORY
          </text>
          <circle cx="206" cy="-4" r="4.5" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
          <text x="217" y="-1" {...label(9.5)}>
            CANDIDATE
          </text>
        </g>
      </svg>
    </>
  );
};
