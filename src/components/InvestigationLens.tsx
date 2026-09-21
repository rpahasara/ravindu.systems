import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ZoomIn } from 'lucide-react';

interface InvestigationLensProps {
  children: React.ReactNode;
  /** Magnification factor, defaults to 1.3 */
  zoom?: number;
  /** Diameter/size of the glass lens in px, defaults to 190 */
  lensSize?: number;
  /** Label shown on technical HUD reticle, defaults to 'INSPECT' */
  label?: string;
  className?: string;
}

/**
 * InvestigationLens
 * A selective, optically refined glass-lens interaction inspired by macOS
 * frosted glass and optical inspection tools.
 * 
 * Magnifies underlying visual content smoothly as the cursor moves across
 * technical diagrams, maps, and architectures. Safe pointer-events,
 * graceful mobile fallback, and zero neon/cartoon distortions.
 */
export const InvestigationLens: React.FC<InvestigationLensProps> = ({
  children,
  zoom = 1.3,
  lensSize = 190,
  label = 'INSPECT · 1.3X',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [mobileInspectOpen, setMobileInspectOpen] = useState(false);

  // Check if touch-primary device on mount
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const touchCheck = window.matchMedia('(pointer: coarse)').matches;
      setIsMobile(touchCheck);
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (!isMobile) setIsHovered(true);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  // Calculate coordinates for magnified view inside lens
  const halfLens = lensSize / 2;
  const lensLeft = mousePos.x - halfLens;
  const lensTop = mousePos.y - halfLens;

  // Offset the duplicate layer inside the lens so the point under cursor aligns
  const contentOffsetX = -mousePos.x * zoom + halfLens;
  const contentOffsetY = -mousePos.y * zoom + halfLens;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative group select-none ${className}`}
    >
      {/* Base content layer */}
      <div className="w-full h-full relative">
        {children}
      </div>

      {/* Inspection Lens (Desktop Hover) */}
      <AnimatePresence>
        {!isMobile && isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            style={{
              width: lensSize,
              height: lensSize,
              left: lensLeft,
              top: lensTop,
              boxShadow:
                'inset 0 1px 2px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.5), 0 20px 45px -8px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.22)',
            }}
            className="absolute rounded-full pointer-events-none z-30 overflow-hidden backdrop-blur-[2px] bg-black/35"
          >
            {/* Magnified content container */}
            <div
              style={{
                position: 'absolute',
                left: contentOffsetX,
                top: contentOffsetY,
                width: containerRef.current?.offsetWidth || '100%',
                height: containerRef.current?.offsetHeight || '100%',
                transform: `scale(${zoom})`,
                transformOrigin: '0 0',
              }}
              className="pointer-events-none select-none"
            >
              {children}
            </div>

            {/* Glass Specular Highlights and Optical Rim (Inspired by reference) */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 35% 25%, rgba(255, 255, 255, 0.16) 0%, transparent 60%)',
              }}
            />

            {/* Subtle technical reticle markings */}
            <div className="absolute inset-0 rounded-full border border-white/20 pointer-events-none flex items-center justify-center">
              {/* Subtle crosshair notches */}
              <div className="absolute top-2 w-[1px] h-2 bg-white/40" />
              <div className="absolute bottom-2 w-[1px] h-2 bg-white/40" />
              <div className="absolute left-2 h-[1px] w-2 bg-white/40" />
              <div className="absolute right-2 h-[1px] w-2 bg-white/40" />
              
              {/* Micro badge */}
              <div className="absolute bottom-3 px-2 py-0.5 rounded-full bg-black/60 border border-white/15 text-[9px] font-mono tracking-wider text-neutral-300 uppercase">
                {label}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile inspection pill hint & trigger */}
      {isMobile && (
        <div className="mt-3 flex items-center justify-between px-1">
          <span className="text-[11px] font-mono text-neutral-400 flex items-center gap-1.5">
            <ZoomIn size={12} className="text-neutral-400" />
            Diagram available in high resolution
          </span>
          <button
            type="button"
            onClick={() => setMobileInspectOpen(!mobileInspectOpen)}
            className="text-[11px] text-neutral-300 underline underline-offset-4 decoration-neutral-600 hover:text-white transition-colors"
          >
            {mobileInspectOpen ? 'Standard view' : 'Zoom 1.3x'}
          </button>
        </div>
      )}

      {/* Mobile expanded zoom state */}
      {isMobile && mobileInspectOpen && (
        <div className="mt-2 p-3 rounded-2xl border border-white/10 bg-neutral-950 overflow-x-auto">
          <div style={{ transform: 'scale(1.25)', transformOrigin: 'top left' }} className="py-2">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};
