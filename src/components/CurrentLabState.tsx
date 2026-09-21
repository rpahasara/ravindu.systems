import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Compass, Sparkles, Binary } from 'lucide-react';

interface FocusItem {
  id: string;
  category: 'RESEARCHING' | 'BUILDING' | 'WRITING' | 'EXPLORING';
  title: string;
  context: string;
  tag: string;
  targetPage: 'thread' | 'research' | 'article';
  targetParam?: string;
  href: string;
}

const FOCUS_ITEMS: FocusItem[] = [
  {
    id: 'focus-researching',
    category: 'RESEARCHING',
    title: 'Memory & Continuity',
    context: 'Episodic distillation, forgetting curves, and invariant state anchors across context resets.',
    tag: 'THREAD TH-01',
    targetPage: 'thread',
    targetParam: 'thread-01',
    href: '/research/threads/thread-01',
  },
  {
    id: 'focus-building',
    category: 'BUILDING',
    title: 'Persistent Memory Prototype',
    context: 'Epistemic tiering gate engine distinguishing verified telemetry from generative recall.',
    tag: 'LAB ARCHITECTURE',
    targetPage: 'research',
    targetParam: undefined,
    href: '/research',
  },
  {
    id: 'focus-writing',
    category: 'WRITING',
    title: 'Memory Is Not Truth',
    context: 'Why persistence is dangerous without verification, and why synthetic recall must be treated as hypothesis.',
    tag: 'TECHNICAL ESSAY',
    targetPage: 'article',
    targetParam: 'memory-is-not-truth',
    href: '/writing/memory-is-not-truth',
  },
  {
    id: 'focus-exploring',
    category: 'EXPLORING',
    title: 'Governed Autonomy',
    context: 'Separation of intelligence and execution authority via deterministic out-of-band policy kernels.',
    tag: 'THREAD TH-02',
    targetPage: 'thread',
    targetParam: 'thread-02',
    href: '/research/threads/thread-02',
  },
];

const SATELLITES = [
  {
    id: 'sat-rd',
    label: 'ACTIVE // R&D',
    subtext: 'Continuous Labs',
    relatedFocusId: 'focus-building',
    // Positioned ~74px outside left edge (12px farther out from main card)
    style: {
      top: '-20px',
      left: '-74px',
    },
    icon: Binary,
    targetPage: 'research' as const,
    targetParam: undefined,
  },
  {
    id: 'sat-mem',
    label: 'MEMORY // CONTINUITY',
    subtext: 'Epistemic Gates',
    relatedFocusId: 'focus-researching',
    // Positioned ~78px outside right edge (12px farther out from main card)
    style: {
      top: '38%',
      right: '-78px',
    },
    icon: Sparkles,
    targetPage: 'thread' as const,
    targetParam: 'thread-01',
  },
  {
    id: 'sat-autonomy',
    label: 'GOVERNED // AUTONOMY',
    subtext: 'Zero-Trust Policy',
    relatedFocusId: 'focus-exploring',
    // Positioned ~80px outside left edge (12px farther out from main card)
    style: {
      bottom: '16%',
      left: '-80px',
    },
    icon: Compass,
    targetPage: 'thread' as const,
    targetParam: 'thread-02',
  },
];

const DEFAULT_CONNECTOR_COORDS: Record<string, { x1: number; y1: number; x2: number; y2: number }> = {
  'sat-rd': { x1: 90, y1: 24, x2: 32, y2: 120 },
  'sat-mem': { x1: 462, y1: 222, x2: 508, y2: 222 },
  'sat-autonomy': { x1: 95, y1: 410, x2: 32, y2: 410 },
};

interface CurrentLabStateProps {
  onNavigate: (page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread', param?: string) => void;
}

export const CurrentLabState: React.FC<CurrentLabStateProps> = ({ onNavigate }) => {
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [hoveredChipId, setHoveredChipId] = useState<string | null>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isPanelHovered, setIsPanelHovered] = useState(false);
  const [connectorCoords, setConnectorCoords] = useState(DEFAULT_CONNECTOR_COORDS);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLElement | null>>({});
  const rowRefs = useRef<Record<string, HTMLElement | null>>({});
  const prefersReducedMotion = useReducedMotion();

  // Find active chip if row is hovered, or active row if chip is hovered/focused
  const activeFocusId =
    hoveredItemId ||
    (hoveredChipId ? SATELLITES.find((s) => s.id === hoveredChipId)?.relatedFocusId ?? null : null);

  // Active connector satellite ID when either a satellite chip or its related row is active
  const activeConnectorSatId =
    hoveredChipId ||
    (hoveredItemId ? SATELLITES.find((s) => s.relatedFocusId === hoveredItemId)?.id ?? null : null);

  // Measure pixel-exact endpoints for subtle relationship hairline connectors
  const updateConnectorCoords = useCallback(() => {
    if (!cardWrapperRef.current) return;
    const wrapperRect = cardWrapperRef.current.getBoundingClientRect();
    if (!wrapperRect.width) return;

    const newCoords: Record<string, { x1: number; y1: number; x2: number; y2: number }> = {};

    SATELLITES.forEach((sat) => {
      const chipEl = chipRefs.current[sat.id];
      const rowEl = rowRefs.current[sat.relatedFocusId];
      if (!chipEl || !rowEl) {
        newCoords[sat.id] = DEFAULT_CONNECTOR_COORDS[sat.id];
        return;
      }

      const chipRect = chipEl.getBoundingClientRect();
      const rowRect = rowEl.getBoundingClientRect();

      let x1 = 0;
      let y1 = 0;
      let x2 = 0;
      let y2 = 0;

      if (sat.id === 'sat-rd') {
        // Top-left chip connecting to top-left of row 0
        x1 = Math.round(chipRect.right - wrapperRect.left - 20);
        y1 = Math.round(chipRect.bottom - wrapperRect.top - 2);
        x2 = Math.round(rowRect.left - wrapperRect.left);
        y2 = Math.round(rowRect.top - wrapperRect.top + 22);
      } else if (sat.id === 'sat-mem') {
        // Right-side chip connecting to right edge of row 1
        x1 = Math.round(chipRect.left - wrapperRect.left + 2);
        y1 = Math.round(chipRect.top + chipRect.height / 2 - wrapperRect.top);
        x2 = Math.round(rowRect.right - wrapperRect.left);
        y2 = Math.round(rowRect.top + rowRect.height / 2 - wrapperRect.top);
      } else if (sat.id === 'sat-autonomy') {
        // Lower-left chip connecting to left edge of row 3
        x1 = Math.round(chipRect.right - wrapperRect.left - 4);
        y1 = Math.round(chipRect.top + chipRect.height / 2 - wrapperRect.top);
        x2 = Math.round(rowRect.left - wrapperRect.left);
        y2 = Math.round(rowRect.top + rowRect.height / 2 - wrapperRect.top);
      }

      newCoords[sat.id] = { x1, y1, x2, y2 };
    });

    setConnectorCoords(newCoords);
  }, []);

  useEffect(() => {
    updateConnectorCoords();
    window.addEventListener('resize', updateConnectorCoords);
    return () => window.removeEventListener('resize', updateConnectorCoords);
  }, [updateConnectorCoords]);

  useEffect(() => {
    if (activeConnectorSatId) {
      updateConnectorCoords();
    }
  }, [activeConnectorSatId, mouseOffset, updateConnectorCoords]);

  // Gentle optical mouse parallax on desktop
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    setMouseOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
    setHoveredItemId(null);
    setHoveredChipId(null);
    setIsPanelHovered(false);
  };

  return (
    <section
      id="current-lab-state"
      className="relative w-full pt-16 sm:pt-20 md:pt-24 pb-20 sm:pb-24 md:pb-28 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 overflow-x-clip"
    >
      {/* SVG noise texture filter for authentic icy frosted micro-grain */}
      <svg className="hidden" aria-hidden="true">
        <defs>
          <filter id="ice-frost-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="0 0 0 0 1   0 0 0 0 1   0 0 0 0 1  0 0 0 0.035 0" />
          </filter>
        </defs>
      </svg>

      <div className="w-full max-w-[1440px] mx-auto overflow-visible">
        {/* Section Intro */}
        <div className="text-center flex flex-col items-center max-w-2xl mx-auto mb-12 sm:mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md mb-4"
            style={{
              boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.15)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-neutral-300">
              CURRENT LAB STATE
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight"
          >
            What I’m investigating now.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-3.5 text-neutral-400 text-sm sm:text-base font-normal max-w-lg leading-relaxed"
          >
            A live snapshot of the research, systems, and writing currently in focus.
          </motion.p>
        </div>

        {/* Central Glass Instrument Area (Overflow visible to allow orbiting satellites) */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative max-w-4xl mx-auto flex items-center justify-center min-h-[580px] py-6 overflow-visible"
        >
          {/* =========================================================
              LAYER 0: BACKGROUND ATMOSPHERE (z-0)
              Very restrained monochrome optical layer so the icy glass
              has authentic depth, soft light gradients, and topology to refract.
             ========================================================= */}
          <div
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-visible"
            aria-hidden="true"
          >
            {/* Soft, cool-silver blurred silhouette & atmospheric light source */}
            <div
              className="w-[360px] sm:w-[460px] h-[420px] sm:h-[500px] rounded-full opacity-25 filter blur-[80px] bg-gradient-to-tr from-white/35 via-neutral-400/15 to-transparent transition-transform duration-700 ease-out"
              style={{
                transform: `translate(${mouseOffset.x * -0.7}px, ${mouseOffset.y * -0.7}px)`,
              }}
            />

            {/* Subtle secondary graphite ambient depth */}
            <div className="absolute w-[280px] h-[280px] rounded-full opacity-15 filter blur-[55px] bg-white/20" />

            {/* Concentric optical coordinate calibration rings */}
            <div className="absolute w-[520px] sm:w-[580px] h-[520px] sm:h-[580px] rounded-full border border-white/[0.04] opacity-60" />
            <div className="absolute w-[360px] sm:w-[420px] h-[360px] sm:h-[420px] rounded-full border border-white/[0.035] opacity-50" />
            <div className="absolute w-[200px] h-[200px] rounded-full border border-white/[0.03] opacity-40" />
            <div className="absolute w-full max-w-[680px] h-[1px] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
          </div>

          {/* Wrapper for Card + Orbiting Satellites to anchor absolute positions precisely */}
          <div ref={cardWrapperRef} className="relative w-full max-w-[540px] mx-auto overflow-visible">
            {/* =========================================================
                LAYER 2.5: TEMPORARY CONNECTOR LINES (z-[25])
                Subtle optical hairline between satellite & related focus row.
                Revealed smoothly only when a satellite chip or its row is
                hovered / keyboard-focused.
                Desktop only (< lg hidden to avoid mobile clutter).
               ========================================================= */}
            <svg
              className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full overflow-visible z-[25]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="connector-line-grad-left" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.28)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.16)" />
                </linearGradient>
                <linearGradient id="connector-line-grad-right" x1="100%" y1="0%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.28)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.16)" />
                </linearGradient>
              </defs>

              {SATELLITES.map((sat) => {
                const coords = connectorCoords[sat.id];
                if (!coords) return null;

                const isActive = activeConnectorSatId === sat.id;
                const isLeft = sat.id === 'sat-rd' || sat.id === 'sat-autonomy';
                const gradId = isLeft ? 'url(#connector-line-grad-left)' : 'url(#connector-line-grad-right)';

                const pathD = `M ${coords.x1} ${coords.y1} L ${coords.x2} ${coords.y2}`;

                return (
                  <g
                    key={`connector-${sat.id}`}
                    className={`transition-opacity duration-150 ease-out ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      transitionDuration: prefersReducedMotion ? '60ms' : '150ms',
                    }}
                  >
                    {/* Soft optical underlay for depth and anti-aliasing */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.10)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      className="filter blur-[1px]"
                    />

                    {/* Crisp optical hairline (1px) */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={gradId}
                      strokeWidth="1"
                      strokeLinecap="round"
                    />

                    {/* Micro-terminal anchor at satellite origin */}
                    <circle
                      cx={coords.x1}
                      cy={coords.y1}
                      r="1.4"
                      fill="rgba(255, 255, 255, 0.40)"
                    />

                    {/* Micro-terminal anchor at row target */}
                    <circle
                      cx={coords.x2}
                      cy={coords.y2}
                      r="1.4"
                      fill="rgba(255, 255, 255, 0.40)"
                    />
                  </g>
                );
              })}
            </svg>

            {/* =========================================================
                LAYER 3: FLOATING SATELLITES (z-30 / above main card)
                Positioned 8–12px farther outside card edges (~74–80px separation).
                Interactive mini-chips with clear purpose:
                - cursor:pointer
                - on hover/focus: brighten icy edge slightly & highlight related row in main card
                - click: focus/navigate corresponding research item
                - accessible: keyboard focusable, readable contrast
                - desktop only (hidden on mobile to prevent clipping/overlap)
               ========================================================= */}
            <div className="hidden lg:block overflow-visible pointer-events-auto">
              {SATELLITES.map((sat, idx) => {
                const Icon = sat.icon;
                const isChipActive =
                  hoveredChipId === sat.id || hoveredItemId === sat.relatedFocusId;

                return (
                  <motion.div
                    key={sat.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.15 + idx * 0.1 }}
                    style={{
                      ...sat.style,
                      transform: prefersReducedMotion
                        ? 'none'
                        : `translate(${mouseOffset.x * (idx % 2 === 0 ? 0.9 : -0.8)}px, ${
                            mouseOffset.y * (idx % 2 === 0 ? 0.9 : -0.8)
                          }px)`,
                    }}
                    className="absolute z-30"
                  >
                    <button
                      ref={(el) => {
                        chipRefs.current[sat.id] = el;
                      }}
                      type="button"
                      role="button"
                      tabIndex={0}
                      onClick={() => onNavigate(sat.targetPage, sat.targetParam)}
                      onMouseEnter={() => setHoveredChipId(sat.id)}
                      onMouseLeave={() => setHoveredChipId(null)}
                      onFocus={() => setHoveredChipId(sat.id)}
                      onBlur={() => setHoveredChipId(null)}
                      aria-label={`Inspect ${sat.label}: ${sat.subtext}. Navigate to related item`}
                      className={`group relative flex items-center gap-3 px-4.5 py-2.5 sm:px-5 sm:py-2.5 rounded-2xl cursor-pointer text-left transition-all duration-250 select-none focus-visible:outline-none focus-visible:ring-1.5 focus-visible:ring-white/80 active:scale-[0.98] ${
                        isChipActive ? 'scale-[1.03] -translate-y-0.5' : 'hover:scale-[1.02]'
                      }`}
                      style={{
                        // Icy macOS glass formula for small floating controls
                        background: isChipActive ? 'rgba(24, 28, 36, 0.82)' : 'rgba(20, 23, 30, 0.68)',
                        backdropFilter: 'blur(28px) saturate(130%) brightness(108%)',
                        WebkitBackdropFilter: 'blur(28px) saturate(130%) brightness(108%)',
                        boxShadow: isChipActive
                          ? 'inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.48), inset 0 0 0 1px rgba(255, 255, 255, 0.28), inset 0 -1px 0 0 rgba(0, 0, 0, 0.5), 0 20px 42px -4px rgba(0, 0, 0, 0.9), 0 0 24px 0 rgba(255, 255, 255, 0.08)'
                          : 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.14), inset 0 -1px 0 0 rgba(0, 0, 0, 0.4), 0 16px 36px -4px rgba(0, 0, 0, 0.85), 0 0 20px 0 rgba(255, 255, 255, 0.04)',
                      }}
                    >
                      {/* Top rim specular highlight line - brightens slightly when active */}
                      <div
                        className={`pointer-events-none absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent ${
                          isChipActive ? 'via-white/70' : 'via-white/40'
                        } to-transparent transition-opacity duration-250`}
                        aria-hidden="true"
                      />

                      <div
                        className={`w-6.5 h-6.5 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                          isChipActive
                            ? 'bg-white/[0.16] border-white/40 text-white'
                            : 'bg-white/[0.08] border-white/15 text-neutral-300 group-hover:text-white group-hover:border-white/30'
                        }`}
                      >
                        <Icon size={13} />
                      </div>
                      <div className="whitespace-nowrap">
                        <span
                          className={`block text-[11px] font-mono font-medium uppercase tracking-[0.08em] transition-colors ${
                            isChipActive ? 'text-white' : 'text-neutral-200 group-hover:text-white'
                          }`}
                        >
                          {sat.label}
                        </span>
                        <span
                          className={`block text-[10px] font-sans tracking-tight transition-colors ${
                            isChipActive ? 'text-neutral-200' : 'text-neutral-400 group-hover:text-neutral-300'
                          }`}
                        >
                          {sat.subtext}
                        </span>
                      </div>
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {/* =========================================================
                LAYER 2: CENTRAL GLASS INSTRUMENT (z-20)
                Deep, icy, optical macOS-like translucent material.
                Multi-layer specular rim, internal cold reflection sheen,
                layered black shadows + pale specular bloom.
               ========================================================= */}
            <motion.div
              id="central-glass-instrument"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, delay: 0.1 }}
              onMouseEnter={() => setIsPanelHovered(true)}
              onMouseLeave={() => setIsPanelHovered(false)}
              style={{
                transform: prefersReducedMotion
                  ? 'none'
                  : `translate(${mouseOffset.x * 0.35}px, ${mouseOffset.y * 0.35}px)`,
                // Icy dark glass formula inspired by macOS optical material reference
                background: isPanelHovered ? 'rgba(18, 21, 28, 0.62)' : 'rgba(17, 20, 26, 0.54)',
                backdropFilter: 'blur(36px) saturate(125%) brightness(105%)',
                WebkitBackdropFilter: 'blur(36px) saturate(125%) brightness(105%)',
                boxShadow: isPanelHovered
                  ? 'inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.32), inset 1px 0 1px 0 rgba(255, 255, 255, 0.15), inset 0 -1.5px 1.5px 0 rgba(0, 0, 0, 0.6), inset -1px 0 1px 0 rgba(255, 255, 255, 0.08), 0 32px 80px -10px rgba(0, 0, 0, 0.95), 0 12px 30px rgba(0, 0, 0, 0.75), 0 0 50px rgba(255, 255, 255, 0.035)'
                  : 'inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.24), inset 1px 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 -1.5px 1.5px 0 rgba(0, 0, 0, 0.6), inset -1px 0 1px 0 rgba(255, 255, 255, 0.06), 0 28px 70px -10px rgba(0, 0, 0, 0.92), 0 8px 24px rgba(0, 0, 0, 0.65), 0 0 40px rgba(255, 255, 255, 0.02)',
              }}
              className="relative z-20 w-full rounded-3xl sm:rounded-[36px] p-6 sm:p-8 md:p-9 flex flex-col justify-between overflow-hidden transition-all duration-400"
            >
              {/* Refined gradient outer rim: light catching curved optical glass */}
              <div
                className="pointer-events-none absolute inset-0 rounded-3xl sm:rounded-[36px] p-[1px] z-10"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255, 255, 255, 0.36) 0%, rgba(255, 255, 255, 0.14) 35%, rgba(255, 255, 255, 0.04) 75%, rgba(255, 255, 255, 0.20) 100%)',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
                aria-hidden="true"
              />

              {/* Icy micro-frosting texture overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-40 mix-blend-overlay z-0"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
                  backgroundSize: '8px 8px',
                }}
                aria-hidden="true"
              />

              {/* Internal soft reflection layer: top-left specular sheen, shifts subtly */}
              <div
                className="pointer-events-none absolute -top-12 -left-12 w-80 h-80 rounded-full opacity-35 filter blur-3xl z-0 transition-transform duration-700 ease-out"
                style={{
                  background: 'radial-gradient(circle, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0.08) 50%, transparent 75%)',
                  transform: `translate(${mouseOffset.x * 0.6}px, ${mouseOffset.y * 0.6}px)`,
                }}
                aria-hidden="true"
              />

              {/* Top rim specular highlight curve */}
              <div
                className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] z-10 opacity-75"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.5) 30%, rgba(255, 255, 255, 0.65) 50%, rgba(255, 255, 255, 0.5) 70%, transparent 100%)',
                  filter: 'drop-shadow(0 1px 3px rgba(255, 255, 255, 0.4))',
                }}
                aria-hidden="true"
              />

              {/* Instrument Header */}
              <div className="relative z-10 flex items-center justify-between pb-5 mb-5 border-b border-white/[0.09]">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-white relative">
                    <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-75" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-200 font-semibold">
                    CURRENT FOCUS
                  </span>
                </div>

                <div
                  className="px-2.5 py-1 rounded-full border border-white/15 bg-white/[0.05] text-[10px] font-mono text-neutral-300 uppercase tracking-widest"
                  style={{
                    boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.18)',
                  }}
                >
                  LIVE INSTRUMENT
                </div>
              </div>

              {/* Focus Items List */}
              <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3" role="list">
                {FOCUS_ITEMS.map((item) => {
                  const isItemActive = activeFocusId === item.id;

                  return (
                    <a
                      key={item.id}
                      ref={(el) => {
                        rowRefs.current[item.id] = el;
                      }}
                      id={item.id}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.targetPage, item.targetParam);
                      }}
                      onMouseEnter={() => setHoveredItemId(item.id)}
                      onMouseLeave={() => setHoveredItemId(null)}
                      onFocus={() => setHoveredItemId(item.id)}
                      onBlur={() => setHoveredItemId(null)}
                      role="listitem"
                      aria-label={`${item.category}: ${item.title}. ${item.context}`}
                      className={`group relative w-full text-left rounded-2xl border transition-all duration-250 p-4 sm:p-4.5 cursor-pointer block no-underline focus-visible:outline-none focus-visible:ring-1.5 focus-visible:ring-white/70 active:scale-[0.99] ${
                        isItemActive
                          ? 'border-white/30 bg-white/[0.09] shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_0_rgba(0,0,0,0.4),0_10px_24px_rgba(0,0,0,0.55)] -translate-y-[1px]'
                          : 'border-white/[0.08] bg-black/35 hover:border-white/20 hover:bg-white/[0.05]'
                      }`}
                      style={{
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {/* Category Label */}
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-medium uppercase group-hover:text-neutral-200 transition-colors">
                              {item.category}
                            </span>
                            <span className="text-[9px] font-mono text-neutral-400 tracking-wider">
                              // {item.tag}
                            </span>
                          </div>

                          {/* Item Title */}
                          <h3 className="text-base sm:text-[17px] font-medium text-white tracking-tight leading-snug group-hover:text-white">
                            {item.title}
                          </h3>

                          {/* Inspection Context - Subtle optical revelation */}
                          <p
                            className={`mt-1.5 text-xs text-neutral-400 leading-relaxed font-normal transition-all duration-250 ${
                              isItemActive
                                ? 'text-neutral-200 opacity-100'
                                : 'text-neutral-400 opacity-85 sm:line-clamp-1 group-hover:line-clamp-none'
                            }`}
                          >
                            {item.context}
                          </p>
                        </div>

                        {/* Tactile Arrow Indicator */}
                        <div
                          className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-200 mt-0.5 ${
                            isItemActive
                              ? 'border-white/35 bg-white/20 text-white translate-x-[1px] -translate-y-[1px] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                              : 'border-white/12 bg-white/[0.04] text-neutral-400 group-hover:text-white'
                          }`}
                          aria-hidden="true"
                        >
                          <ArrowUpRight size={14} />
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>

              {/* Instrument Footer / Lens Calibration Notch */}
              <div className="relative z-10 mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-mono text-neutral-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-300" />
                  <span>STATE: CONVERGED · TELEMETRY INTACT</span>
                </div>
                <span className="text-neutral-400 hidden sm:inline">PROVENANCE VERIFIED</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
