import React from 'react';
import type { StageProps } from './InstrumentCard';

// GATE — DevSecOps & Security (the SYS-02 supply-chain pattern).
//
// Two artifacts that look the same travel the pipeline side by side. One collects
// evidence at every station (provenance, signature, inventory); the other collects
// nothing. At the admission gate the first is checked item by item and let through;
// the second is stopped. The point of the picture is the point of the practice:
// trust is decided by evidence, not by appearance.
//   0 Build  provenance attached        2 Scan   inventory attached, contents examined
//   1 Sign   signature attached         3 Admit  evidence verified; the other is blocked
// A pure function of the step. It is the published pattern, not live findings.

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const T = (props: string, ms = 800, delay = 0) =>
  props.split(',').map((p) => `${p.trim()} ${ms}ms ${EASE} ${delay}ms`).join(', ');

const STATIONS = [50, 150, 250, 350];
const TOP = 122;
const BOTTOM = 236;
const GATE_X = 350;
const CHIPS = [
  { x: -27, y: -50 },
  { x: 0, y: -60 },
  { x: 27, y: -50 },
];

const CSS = `
  .gt-flow{stroke-dasharray:3 9;animation:dash-flow 1.4s linear infinite}
  .gt-scan{animation:gt-scan 1.1s ease-in-out infinite alternate}
  @keyframes gt-scan{from{transform:translateY(-12px)}to{transform:translateY(12px)}}
  .gt-shake{animation:gt-shake .5s ease-in-out .55s 1}
  @keyframes gt-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}60%{transform:translateX(2px)}}
  .gt-paused .gt-flow,.gt-paused .gt-scan{animation-play-state:paused}
  @media (prefers-reduced-motion:reduce){.gt-flow,.gt-scan,.gt-shake{animation:none}}
`;

const label = (size = 9.5): React.SVGProps<SVGTextElement> => ({
  fontFamily: MONO,
  fontSize: size,
  letterSpacing: 1.6,
  fill: 'rgba(255,255,255,0.5)',
});

export const GateStage: React.FC<StageProps> = ({ active, running }) => {
  const signed = active >= 1;
  const admit = active >= 3;
  const x = STATIONS[Math.min(active, 3)];
  const twinX = admit ? GATE_X - 34 : STATIONS[Math.min(active, 2)];

  return (
    <>
      <style>{CSS}</style>

      {/* Drafting grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 stage-far"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '25px 25px',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 45% at 86% 40%, rgba(255,255,255,0.07), transparent 70%), radial-gradient(120% 90% at 50% 50%, transparent 35%, rgba(0,0,0,0.88) 100%)',
        }}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 400 320"
        preserveAspectRatio="xMidYMid meet"
        className={`absolute inset-0 w-full h-full ${running ? '' : 'gt-paused'}`}
        fill="none"
      >
        {/* Station guides */}
        {STATIONS.slice(0, 3).map((sx, i) => (
          <g key={sx}>
            <path d={`M${sx} 50 V286`} stroke="rgba(255,255,255,0.09)" strokeWidth="1" strokeDasharray="2 6" />
            <circle cx={sx} cy={TOP} r="2" fill={active >= i ? '#fff' : 'rgba(255,255,255,0.35)'} style={{ transition: 'fill 500ms ease' }} />
            <circle cx={sx} cy={BOTTOM} r="2" fill="rgba(255,255,255,0.3)" />
          </g>
        ))}

        {/* Two tracks: one accumulates evidence, one does not */}
        <path d={`M16 ${TOP} H${GATE_X}`} stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path className="gt-flow" d={`M16 ${TOP} H${GATE_X}`} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
        <path
          d={`M${GATE_X} ${TOP} H392`}
          stroke={admit ? 'var(--signal)' : 'rgba(255,255,255,0.2)'}
          strokeWidth="1"
          style={{ transition: 'stroke 600ms ease 900ms' }}
        />
        <path d={`M16 ${BOTTOM} H${GATE_X}`} stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="4 5" />

        <text x="18" y={TOP + 30} {...label()}>
          WITH EVIDENCE
        </text>
        <text x="18" y={BOTTOM + 30} {...label()}>
          WITHOUT
        </text>

        {/* The admission gate: posts, and one door per track */}
        <g stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round">
          <path d={`M${GATE_X} 52 V${TOP - 24}`} />
          <path d={`M${GATE_X} ${TOP + 24} V${BOTTOM - 24}`} />
          <path d={`M${GATE_X} ${BOTTOM + 24} V286`} />
        </g>
        <path
          d={`M${GATE_X} ${TOP - 24} V${TOP + 24}`}
          stroke={admit ? 'var(--signal)' : '#fff'}
          strokeWidth="3"
          strokeLinecap="round"
          style={{
            transform: admit ? 'translateY(-46px)' : 'none',
            transition: `${T('transform', 700, 950)}, stroke 400ms ease 900ms`,
          }}
        />
        <path
          key={admit ? 'shut' : 'idle'}
          className={admit ? 'gt-shake' : undefined}
          d={`M${GATE_X} ${BOTTOM - 24} V${BOTTOM + 24}`}
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <text x="392" y="40" textAnchor="end" {...label()}>
          ADMISSION GATE
        </text>

        {/* The artifact that cannot prove anything */}
        <g style={{ transform: `translate(${twinX}px, ${BOTTOM}px)`, transition: T('transform', 1000) }}>
          <g style={{ opacity: admit ? 0.45 : 0.8, transition: T('opacity', 600, 600) }}>
            <rect x="-13" y="-13" width="26" height="26" rx="5" fill="#08080a" stroke="rgba(255,255,255,0.7)" strokeWidth="1.4" strokeDasharray="3 3" />
            <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill="rgba(255,255,255,0.45)" />
          </g>
          <g
            stroke="#fff"
            strokeWidth="1.8"
            strokeLinecap="round"
            style={{ opacity: admit ? 1 : 0, transition: T('opacity', 400, 800) }}
          >
            <path d="M-5 -31 L5 -21" />
            <path d="M5 -31 L-5 -21" />
          </g>
          <text
            x="0"
            y="33"
            textAnchor="middle"
            {...label()}
            fill="rgba(255,255,255,0.75)"
            style={{ opacity: admit ? 1 : 0, transition: T('opacity', 400, 800) }}
          >
            BLOCKED
          </text>
        </g>

        {/* The artifact that carries its evidence */}
        <g style={{ transform: `translate(${x}px, ${TOP}px)`, transition: T('transform', 1000) }}>
          {/* Evidence chain: provenance, signature, inventory */}
          {CHIPS.map((c, i) => {
            const issued = active >= i;
            const checked = admit;
            return (
              <g key={i} style={{ opacity: issued ? 1 : 0, transition: T('opacity', 600, issued ? 350 : 0) }}>
                <path d={`M${c.x} ${c.y + 10} L${c.x * 0.3} -14`} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <g
                  style={{
                    transform: issued ? 'none' : 'translateY(-8px)',
                    transition: T('transform', 700, issued ? 350 : 0),
                  }}
                >
                  <rect
                    x={c.x - 8}
                    y={c.y - 10}
                    width="16"
                    height="20"
                    rx="2.5"
                    fill="#08080a"
                    stroke={checked ? 'var(--signal)' : 'rgba(255,255,255,0.85)'}
                    strokeWidth="1.3"
                    style={{ transition: `stroke 400ms ease ${checked ? 250 + i * 220 : 0}ms` }}
                  />
                  <g style={{ opacity: checked ? 0 : 1, transition: `opacity 300ms ease ${checked ? 250 + i * 220 : 0}ms` }}>
                    <path d={`M${c.x - 4} ${c.y - 4} H${c.x + 4}`} stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
                    <path d={`M${c.x - 4} ${c.y} H${c.x + 4}`} stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
                    <path d={`M${c.x - 4} ${c.y + 4} H${c.x + 1}`} stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
                  </g>
                  <path
                    d={`M${c.x - 4} ${c.y} L${c.x - 1} ${c.y + 3} L${c.x + 4.5} ${c.y - 3.5}`}
                    stroke="var(--signal)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ opacity: checked ? 1 : 0, transition: `opacity 300ms ease ${checked ? 300 + i * 220 : 0}ms` }}
                  />
                </g>
              </g>
            );
          })}

          {/* Signature seal */}
          <g
            stroke={admit ? 'var(--signal)' : '#fff'}
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{
              opacity: signed ? 1 : 0,
              transform: signed ? 'scale(1)' : 'scale(1.35)',
              transformBox: 'fill-box',
              transformOrigin: 'center',
              transition: `${T('opacity, transform', 600, signed ? 400 : 0)}, stroke 400ms ease 900ms`,
            }}
          >
            <path d="M-19 -12 V-19 H-12" />
            <path d="M12 -19 H19 V-12" />
            <path d="M19 12 V19 H12" />
            <path d="M-12 19 H-19 V12" />
          </g>

          <rect
            x="-13"
            y="-13"
            width="26"
            height="26"
            rx="5"
            fill="#08080a"
            stroke={admit ? 'var(--signal)' : '#fff'}
            strokeWidth="1.6"
            style={{ transition: 'stroke 400ms ease 900ms', filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.25))' }}
          />
          <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill="#fff" />

          {/* Scan beam */}
          <g style={{ opacity: active === 2 ? 1 : 0, transition: T('opacity', 400, active === 2 ? 600 : 0) }}>
            <path className="gt-scan" d="M-18 0 H18" stroke="#fff" strokeWidth="1.4" style={{ filter: 'drop-shadow(0 0 4px #fff)' }} />
          </g>

          <text
            x="-24"
            y="35"
            textAnchor="end"
            {...label()}
            fill="var(--signal)"
            style={{ opacity: admit ? 1 : 0, transition: T('opacity', 400, 1100) }}
          >
            ADMITTED
          </text>
        </g>

        {/* Legend */}
        <g transform="translate(24 306)">
          <rect x="-4.5" y="-9" width="9" height="9" rx="2" fill="#08080a" stroke="#fff" strokeWidth="1.2" />
          <text x="11" y="-1" {...label()}>
            ARTIFACT
          </text>
          <rect x="97" y="-10" width="7" height="10" rx="1.5" fill="#08080a" stroke="rgba(255,255,255,0.85)" strokeWidth="1.1" />
          <text x="111" y="-1" {...label()}>
            EVIDENCE
          </text>
          <path d="M197 -10 V0" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <text x="205" y="-1" {...label()}>
            GATE
          </text>
        </g>
      </svg>
    </>
  );
};
