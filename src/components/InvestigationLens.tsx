import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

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
          // The lens re-renders the diagram as a magnified visual copy. It is hidden
          // from assistive tech and made inert so screen readers, find-in-page and
          // keyboard focus never meet the content twice.
          <motion.div
            aria-hidden="true"
            inert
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

      {/* On touch/coarse-pointer devices the hover magnifier is disabled entirely, only
          the single base diagram above is shown (no duplicate/zoom surface). */}
    </div>
  );
};
