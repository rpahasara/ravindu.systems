import React, { useState, useEffect } from 'react';
import { InvestigationLens } from './InvestigationLens';
import { ShieldCheck, Database, Fingerprint, Activity, Radio, Cpu, Compass } from 'lucide-react';
import { toPath } from '../lib/routes';

interface NodeData {
  id: string;
  label: string;
  role: string;
  invariant: string;
  note: string;
  status: string;
  x: number;
  y: number;
  category: 'core' | 'exploratory';
  icon: React.ElementType;
  // Canonical id of the published research thread this node opens, if one exists in
  // RESEARCH_THREADS. Nodes without a matching thread stay static (no navigation).
  threadId?: string;
}

const MAP_NODES: NodeData[] = [
  {
    id: 'memory',
    label: 'Memory',
    role: 'Episodic distillation & decay dynamics',
    invariant: 'Recorded ≠ Current',
    note: 'Memory is evidence of prior state, not automatic truth.',
    status: 'Active Prototyping',
    x: 220,
    y: 110,
    category: 'core',
    icon: Database,
    threadId: 'thread-01', // Memory & Continuity
  },
  {
    id: 'governance',
    label: 'Governance',
    role: 'Zero-trust action interception & earned privileges',
    invariant: 'Authority ≠ Intelligence',
    note: 'Probabilistic reasoning proposes; deterministic policy decides.',
    status: 'Formalizing',
    x: 680,
    y: 110,
    category: 'core',
    icon: ShieldCheck,
    threadId: 'thread-02', // Governed Autonomy
  },
  {
    id: 'verification',
    label: 'Verification',
    role: 'Sensor delta assertions over semantic claims',
    invariant: 'Exit Code 0 ≠ Success',
    note: 'State transitions require independent observer proof.',
    status: 'Active Prototyping',
    x: 750,
    y: 310,
    category: 'core',
    icon: Activity,
    threadId: 'thread-03', // Verification & Telemetry
  },
  {
    id: 'identity',
    label: 'Identity',
    role: 'Substrate-agnostic continuity across model swaps',
    invariant: 'State > Model Weights',
    note: 'Identity persists in contracts, memory, and provenance.',
    status: 'Exploratory',
    x: 150,
    y: 310,
    category: 'exploratory',
    icon: Fingerprint,
    threadId: 'thread-04', // Substrate-Agnostic Identity
  },
  {
    id: 'affect',
    label: 'Functional Affect',
    role: 'Resource governance and urgency thresholds',
    invariant: 'Urgency = Resource Governor',
    note: 'Attention modulation and bounds without faux sentiment.',
    status: 'Exploratory',
    x: 240,
    y: 470,
    category: 'exploratory',
    icon: Radio,
  },
  {
    id: 'relationship',
    label: 'Relationship',
    role: 'Epistemic humility & collaborative boundaries',
    invariant: 'Humility > Sycophancy',
    note: 'Enforce boundary contracts without emotional dependency.',
    status: 'Exploratory',
    x: 660,
    y: 470,
    category: 'exploratory',
    icon: Compass,
  },
  {
    id: 'embodiment',
    label: 'Embodiment',
    role: 'OS, filesystem & environmental affordances',
    invariant: 'Affordance Limits Action',
    note: 'Ground agents within real operating system topologies.',
    status: 'Exploratory',
    x: 450,
    y: 530,
    category: 'exploratory',
    icon: Cpu,
  },
];

export const LivingResearchMap: React.FC<{
  onSelectArea?: (areaId: string) => void;
}> = ({ onSelectArea }) => {
  const [activeNode, setActiveNode] = useState<string | null>('memory');
  // Node whose keyboard focus ring is shown. Gated by the browser's own
  // :focus-visible heuristic so the ring appears for keyboard focus, not pointer.
  const [focusedNode, setFocusedNode] = useState<string | null>(null);

  // Touch / coarse-pointer devices: the hover lens is disabled, so don't advertise it.
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const selectedNodeData = MAP_NODES.find((n) => n.id === activeNode);

  return (
    <div className="w-full">
      {/* Visual Canvas Container with Investigation Lens */}
      <div className="relative w-full rounded-3xl border border-white/10 bg-gradient-to-b from-[#101014] to-[#08080a] overflow-hidden p-4 sm:p-6 lg:p-8">
        {/* Coordinate header banner */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-4 text-[11px] font-mono text-neutral-400">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
            <span className="text-white font-medium">SYS.MAP // CONTINUITY TOPOLOGY</span>
            <span className="hidden sm:inline text-neutral-500">· ARCHITECTURAL SCHEMATIC</span>
          </div>
          {!isCoarsePointer && (
            <div className="flex items-center gap-4">
              <span className="text-neutral-400 hidden md:inline">MOVE CURSOR TO INSPECT TOPOLOGY</span>
              <span className="px-2.5 py-0.5 rounded border border-white/15 bg-white/[0.04] text-neutral-300">
                INSPECTION LENS ACTIVE
              </span>
            </div>
          )}
        </div>

        {/* Technical Architecture Canvas */}
        <InvestigationLens label="INSPECT MAP · 1.3X" className="w-full">
          <div className="relative w-full aspect-[16/10] min-h-[380px] sm:min-h-[460px] md:min-h-[520px] bg-black/60 rounded-2xl border border-white/[0.06] flex items-center justify-center overflow-hidden">
            {/* Architectural Grid Background */}
            <svg
              className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <pattern id="research-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="0.5" />
                  <circle cx="0" cy="0" r="1" fill="rgba(255, 255, 255, 0.4)" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#research-grid)" />
            </svg>

            {/* SVG Interactive Topology Diagram */}
            <svg
              viewBox="0 0 900 580"
              className="w-full h-full relative z-10"
              xmlns="http://www.w3.org/2000/svg"
              role="group"
              aria-label="Research topology map. Select a node to inspect its research invariant."
            >
              <defs>
                <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
                  <stop offset="60%" stopColor="#ffffff" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Concentric Orbit Rings around Center */}
              <circle cx="450" cy="290" r="110" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
              <circle cx="450" cy="290" r="180" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2 6" />
              <circle cx="450" cy="290" r="260" fill="none" stroke="rgba(255,255,255,0.04)" />

              {/* Data Bus Vectors Connecting Outer Nodes to Center */}
              {MAP_NODES.map((node) => (
                <g key={`link-${node.id}`}>
                  <line
                    x1="450"
                    y1="290"
                    x2={node.x}
                    y2={node.y}
                    stroke={activeNode === node.id ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.12)'}
                    strokeWidth={activeNode === node.id ? 1.5 : 1}
                    strokeDasharray={node.category === 'exploratory' ? '4 4' : undefined}
                  />
                  <circle
                    cx={(450 + node.x) / 2}
                    cy={(290 + node.y) / 2}
                    r="1.5"
                    fill="rgba(255,255,255,0.5)"
                  />
                </g>
              ))}

              {/* Inter-Node Structural Vectors */}
              <path
                d="M 220 110 Q 450 40 680 110"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="2 3"
              />
              <path
                d="M 150 310 Q 140 190 220 110"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="2 3"
              />
              <path
                d="M 680 110 Q 760 190 750 310"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="2 3"
              />

              {/* CENTRAL ANCHOR: CONTINUITY */}
              <g id="node-center-continuity" className="cursor-default">
                <circle cx="450" cy="290" r="85" fill="url(#centerGlow)" />
                <rect
                  x="370"
                  y="245"
                  width="160"
                  height="90"
                  rx="18"
                  fill="#0b0b0e"
                  stroke="rgba(255, 255, 255, 0.3)"
                  strokeWidth="1.2"
                />
                <circle cx="450" cy="272" r="14" fill="#141418" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1" />
                <circle cx="450" cy="272" r="5" fill="#ffffff" />
                <text
                  x="450"
                  y="306"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="600"
                  letterSpacing="2"
                  fontFamily="'Outfit', sans-serif"
                >
                  CONTINUITY
                </text>
                <text
                  x="450"
                  y="322"
                  textAnchor="middle"
                  fill="#a3a3a3"
                  fontSize="8.5"
                  letterSpacing="1.2"
                  fontFamily="monospace"
                >
                  CENTRAL INVARIANT
                </text>
              </g>

              {/* OUTER NODES */}
              {MAP_NODES.map((node) => {
                const isActive = activeNode === node.id;
                const isCore = node.category === 'core';
                const linked = !!node.threadId;

                // Shared node visuals (identical geometry/appearance whether the node
                // navigates or is static).
                const nodeVisual = (
                  <>
                    {/* Node Glass Card */}
                    <rect
                      x={node.x - 72}
                      y={node.y - 34}
                      width="144"
                      height="68"
                      rx="14"
                      fill={isActive ? '#18181f' : '#0e0e12'}
                      stroke={isActive ? 'rgba(255, 255, 255, 0.6)' : isCore ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.1)'}
                      strokeWidth={isActive ? 1.5 : 1}
                    />

                    {/* Category pill indicator */}
                    <rect
                      x={node.x - 62}
                      y={node.y - 25}
                      width={isCore ? 34 : 46}
                      height="12"
                      rx="4"
                      fill={isCore ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)'}
                    />
                    <text
                      x={node.x - 45}
                      y={node.y - 16}
                      textAnchor="middle"
                      fill={isCore ? '#ffffff' : '#9ca3af'}
                      fontSize="7"
                      fontFamily="monospace"
                      letterSpacing="0.8"
                    >
                      {isCore ? 'CORE' : 'EXPLORE'}
                    </text>

                    {/* Node Title */}
                    <text
                      x={node.x - 60}
                      y={node.y + 4}
                      fill="#ffffff"
                      fontSize="12"
                      fontWeight="600"
                      fontFamily="'Outfit', sans-serif"
                    >
                      {node.label}
                    </text>

                    {/* Invariant Statement (revealed crisply under lens) */}
                    <text
                      x={node.x - 60}
                      y={node.y + 20}
                      fill="#8e8e93"
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      {node.invariant}
                    </text>
                  </>
                );

                // Nodes without a published thread stay static: no href, no tab stop, no
                // button role, no "open" language. Still exposed to assistive technology
                // as a labeled image carrying the node's full descriptive information.
                if (!linked) {
                  return (
                    <g
                      key={node.id}
                      id={`map-node-${node.id}`}
                      role="img"
                      aria-label={`${node.label} — ${node.role}. Invariant: ${node.invariant}. ${node.status}. ${node.note}`}
                      className="cursor-default"
                    >
                      {nodeVisual}
                    </g>
                  );
                }

                const activateNode = () => {
                  setActiveNode(node.id);
                  onSelectArea?.(node.threadId!);
                };

                return (
                  // Native SVG anchor to the node's real published thread: reliably
                  // keyboard-focusable and in tab order across browsers (an SVG <g tabindex>
                  // is not), Enter-activatable. The click is intercepted for reload-free SPA
                  // navigation to the canonical thread route.
                  <a
                    key={node.id}
                    id={`map-node-${node.id}`}
                    href={toPath('thread', node.threadId!)}
                    aria-label={`${node.label} — ${node.role}. Invariant: ${node.invariant}. Open research thread.`}
                    onClick={(e) => {
                      e.preventDefault();
                      activateNode();
                    }}
                    onKeyDown={(e) => {
                      // Chromium does not natively activate an SVG <a> on Enter the way it
                      // does an HTML anchor, so handle Enter explicitly (link semantics:
                      // Enter only, not Space).
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        activateNode();
                      }
                    }}
                    onFocus={(e) => {
                      // Show the ring only for keyboard focus, using the browser heuristic.
                      if (e.currentTarget.matches(':focus-visible')) setFocusedNode(node.id);
                    }}
                    onBlur={() => setFocusedNode((id) => (id === node.id ? null : id))}
                    className="map-node cursor-pointer transition-all duration-200"
                  >
                    {/* Keyboard focus ring (shown only while this node holds keyboard focus) */}
                    <rect
                      x={node.x - 78}
                      y={node.y - 40}
                      width="156"
                      height="80"
                      rx="16"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.92)"
                      strokeWidth="2"
                      style={{
                        opacity: focusedNode === node.id ? 1 : 0,
                        transition: 'opacity 0.15s ease',
                      }}
                    />

                    {nodeVisual}
                  </a>
                );
              })}
            </svg>
          </div>
        </InvestigationLens>

        {/* Inspection Readout Card Below Diagram */}
        {selectedNodeData && (
          <div className="mt-5 p-5 sm:p-6 rounded-2xl border border-white/[0.08] bg-[#0c0c0f] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-10 h-10 rounded-xl border border-white/15 bg-white/[0.04] flex items-center justify-center shrink-0 text-white">
                <selectedNodeData.icon size={18} />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h4 className="text-white font-semibold text-base">
                    {selectedNodeData.label}
                  </h4>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-white/10 bg-white/[0.04] text-neutral-300 uppercase">
                    {selectedNodeData.status}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 mt-1">
                  {selectedNodeData.note}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="font-mono text-xs text-neutral-300 px-3.5 py-2 rounded-lg border border-white/10 bg-black/60">
                <span className="text-neutral-500 mr-2">INVARIANT:</span>
                <span className="text-white font-medium">{selectedNodeData.invariant}</span>
              </div>
              {selectedNodeData.threadId && (
                <a
                  href={toPath('thread', selectedNodeData.threadId)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArea?.(selectedNodeData.threadId!);
                  }}
                  className="glass-pill-btn px-4 py-2 rounded-xl text-xs font-medium text-white transition-all whitespace-nowrap cursor-pointer no-underline inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  Inspect Topic
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
