import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { StageProps } from './InstrumentCard';
import { WORK_CASE_STUDIES } from '../../data/siteData';
import cloudPlatformImg from '../../assets/images/cloud_platform_engineering.webp';

// LOOP — Cloud & Platform Engineering (the SYS-01 reference architecture).
//
// A control loop drawn as the face of a gauge: desired state flows in from the left,
// the control plane walks its four stages around the ring, telemetry leaves on the
// right. The current stage is read out at the centre. Same design as the card it
// replaces in the diptych, re-proportioned for a square stage. Nothing here is a
// metric or a claim; it is the published design.

const VB_W = 800;
const VB_H = 640;
const CX = 400;
const CY = 320;
const RX = 330;
const RY = 216;
const NODE_ANGLES = [212, 328, 32, 148]; // clockwise from upper-left
const NODES = NODE_ANGLES.map((deg) => {
  const t = (deg * Math.PI) / 180;
  return { x: CX + RX * Math.cos(t), y: CY + RY * Math.sin(t) };
});
const ARCS = NODES.map((n, i) => {
  const next = NODES[(i + 1) % NODES.length];
  return `M ${n.x.toFixed(1)} ${n.y.toFixed(1)} A ${RX} ${RY} 0 0 1 ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
});
const EASE = [0.16, 1, 0.3, 1] as const;

const CSS = `
  .rl *{vector-effect:non-scaling-stroke}
  .rl .rl-arc{vector-effect:none;stroke-dasharray:100;stroke-dashoffset:100}
  .rl .rl-arc[data-on='true']{animation:rl-draw 2600ms cubic-bezier(.45,0,.2,1) forwards}
  .rl .rl-arc[data-static='true']{stroke-dashoffset:0}
  @keyframes rl-draw{to{stroke-dashoffset:0}}
  .rl-spin{transform-origin:${CX}px ${CY}px;animation:rl-spin 60s linear infinite}
  @keyframes rl-spin{to{transform:rotate(360deg)}}
  .rl-flow{stroke-dasharray:3 9;animation:dash-flow 1.4s linear infinite}
  .rl-paused .rl-spin,.rl-paused .rl-flow{animation-play-state:paused}
  .rl-node{transform-box:fill-box;transform-origin:center;transition:transform .7s cubic-bezier(.16,1,.3,1),opacity .5s ease,stroke .5s ease,fill .5s ease}
  @media (prefers-reduced-motion:reduce){.rl-spin,.rl-flow{animation:none}.rl .rl-arc[data-on='true']{animation:none;stroke-dashoffset:0}}
`;

export const LoopStage: React.FC<StageProps> = ({ active, running }) => {
  const study = WORK_CASE_STUDIES.find((s) => s.id === 'case-cloud-platform');
  const stages = study?.blueprint.stages ?? [];

  return (
    <>
      <style>{CSS}</style>

      {/* The machine room, held back so the diagram leads */}
      <img
        src={cloudPlatformImg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-[50%_40%] brightness-[0.34] contrast-[1.1] saturate-[0.5] stage-far group-hover/stage:brightness-[0.48]"
        style={{ transition: 'transform 0.9s cubic-bezier(0.16,1,0.3,1), filter 0.7s ease' }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(46% 34% at 50% 50%, rgba(0,0,0,0.82), rgba(0,0,0,0.4) 62%, transparent), radial-gradient(120% 90% at 50% 50%, transparent 45%, rgba(0,0,0,0.8) 100%)',
        }}
      />

      <svg
        aria-hidden="true"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-[5%] w-[90%] h-[90%] overflow-visible"
        fill="none"
      >
        <g className={`rl ${running ? '' : 'rl-paused'}`}>
          {/* Desired state flows in from the left, telemetry leaves on the right */}
          <path
            d={`M -400 ${NODES[0].y.toFixed(1)} H ${(NODES[0].x - 16).toFixed(1)}`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1"
            className="rl-flow"
          />
          <path
            d={`M ${(NODES[2].x + 16).toFixed(1)} ${NODES[2].y.toFixed(1)} H 1200`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1"
            className="rl-flow"
          />

          {/* Gauge ticks, then the loop itself */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={RX + 20}
            ry={RY + 16}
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
              strokeWidth="4.5"
              strokeLinecap="round"
              style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.6))' }}
            />
          ))}

          {/* Stage nodes */}
          {NODES.map((n, i) => {
            const on = active === i;
            return (
              <g key={i}>
                <circle cx={n.x} cy={n.y} r="28" fill="rgba(0,0,0,0.6)" />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="18"
                  className="rl-node"
                  stroke={on ? 'var(--signal)' : 'rgba(255,255,255,0.35)'}
                  strokeWidth="1"
                  style={{ transform: on ? 'scale(1.45)' : 'scale(1)', opacity: on ? 1 : 0.8 }}
                />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="5.5"
                  className="rl-node"
                  fill={on ? 'var(--signal)' : 'rgba(255,255,255,0.8)'}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* The stage the loop is on, read out at the centre like a gauge */}
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-center px-[22%]">
        <span className="text-[8.5px] sm:text-[9px] font-mono tracking-[0.2em] text-neutral-400 uppercase">
          {study?.blueprint.control}
        </span>
        <span className="relative block w-full h-8 mt-1.5 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: EASE }}
              className="absolute inset-0 block text-xl sm:text-2xl font-semibold text-white leading-8 tracking-tight"
            >
              {stages[active]?.title}
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </>
  );
};
