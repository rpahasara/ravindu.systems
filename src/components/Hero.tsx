import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { toPath } from '../lib/routes';

interface HeroProps {
  onExplore?: () => void;
  onContact?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExplore, onContact }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay policy fallback
      });
    }
  }, []);

  return (
    <section
      id="hero-section"
      className="relative min-h-screen w-full flex flex-col justify-center items-start px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 bg-black select-none overflow-hidden"
    >
      {/* Background Looped Video - Clean, visible and uncovered */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
        <video
          ref={videoRef}
          id="hero-bg-video"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="w-full h-full object-cover object-center"
        >
          <source
            src="https://res.cloudinary.com/nlcvj5nx/video/upload/v1790074007/56678-480637377_3.mp4"
            type="video/mp4"
          />
        </video>
      </div>

      {/* Subtle Feathered Local Dark Vignette behind text only (no visible edges) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-14 top-1/2 -translate-y-1/2 w-[720px] max-w-[90vw] h-[640px] rounded-full z-[5] opacity-60 mix-blend-multiply blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 35% 50%, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.45) 45%, transparent 75%)',
        }}
      />

      {/* Hero Content Container - Left Aligned Editorial Block on Unified Wide Grid */}
      <div className="relative z-10 w-full max-w-[1600px] mx-auto flex flex-col items-start text-left pt-24 pb-14 sm:pt-28 sm:pb-18 lg:pt-32 lg:pb-22">
        <div className="max-w-[700px] w-full flex flex-col items-start text-left md:ml-6 lg:ml-10">
          {/* Identity Eyebrow */}
          <motion.span
            id="hero-eyebrow"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 sm:mb-3.5 text-[10.5px] sm:text-xs font-semibold tracking-[0.2em] sm:tracking-[0.24em] text-neutral-400 uppercase text-left leading-normal"
          >
            DEVOPS / DEVSECOPS / CLOUD · INDEPENDENT AI SYSTEMS R&D
          </motion.span>

          {/* Main Headline - Balanced Editorial Scale & Fluid Wrapping */}
          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="text-white font-extrabold tracking-[-0.035em] text-[clamp(2.75rem,5.4vw,3.5rem)] sm:text-[clamp(3.25rem,5vw,4.4rem)] lg:text-[clamp(3.6rem,4.8vw,5.2rem)] xl:text-[clamp(3.8rem,4.5vw,5.5rem)] leading-[0.98] text-left max-w-[660px]"
          >
            Engineering systems.
            <br />
            Studying persistent intelligence.
          </motion.h1>

          {/* Subtitle / Supporting Copy */}
          <motion.p
            id="hero-subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 sm:mt-7 text-neutral-300 text-base sm:text-lg md:text-xl font-normal leading-relaxed tracking-[-0.01em] max-w-[540px] text-left"
          >
            I build secure, reliable cloud systems and independently research persistent and governed AI.
          </motion.p>

          {/* Action Buttons - Naturally elevated with comfortable bottom breathing room */}
          <motion.div
            id="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 sm:mt-9 flex flex-wrap items-center justify-start gap-3 sm:gap-4"
          >
            {/* Primary CTA (navigation → real anchor) */}
            <a
              id="cta-explore-research"
              href={toPath('research')}
              onClick={(e) => {
                e.preventDefault();
                if (onExplore) {
                  onExplore();
                } else {
                  document.getElementById('selected-work')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="glass-cta-primary px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-white rounded-xl transition-all duration-300 cursor-pointer active:scale-95 flex items-center justify-center no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              Explore Research
            </a>

            {/* Secondary CTA (navigation → real anchor) */}
            <a
              id="cta-view-work"
              href={toPath('work')}
              onClick={(e) => {
                e.preventDefault();
                if (onContact) {
                  onContact();
                } else {
                  document.getElementById('what-we-do')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="glass-cta-secondary px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-white/90 rounded-xl transition-all duration-300 cursor-pointer active:scale-95 flex items-center justify-center hover:text-white no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              View Engineering Work
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
