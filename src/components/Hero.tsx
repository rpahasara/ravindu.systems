import React, { useRef, useEffect } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { toPath } from '../lib/routes';

interface HeroProps {
  onExplore?: () => void;
  onContact?: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export const Hero: React.FC<HeroProps> = ({ onExplore, onContact }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // Scroll-linked exit: the copy lifts and thins out while the figure holds a moment
  // longer, so leaving the hero feels like pulling focus rather than a hard cut.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const mediaOpacity = useTransform(scrollYProgress, [0.2, 1], [1, 0.25]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay policy fallback
      });
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero-section"
      className="relative min-h-screen w-full flex flex-col justify-center items-start px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 bg-black select-none overflow-hidden"
    >
      {/* Background Looped Video - Clean, visible and uncovered */}
      <motion.div
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
        style={reduce ? undefined : { scale: mediaScale, opacity: mediaOpacity }}
      >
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
      </motion.div>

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
      <motion.div
        style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
        className="relative z-10 w-full max-w-[1600px] mx-auto flex flex-col items-start text-left pt-24 pb-14 sm:pt-28 sm:pb-18 lg:pt-32 lg:pb-22"
      >
        <div className="max-w-[700px] w-full flex flex-col items-start text-left md:ml-6 lg:ml-10">
          {/* Identity Eyebrow */}
          <motion.span
            id="hero-eyebrow"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="mb-3 sm:mb-3.5 text-[10.5px] sm:text-xs font-semibold tracking-[0.2em] sm:tracking-[0.24em] text-neutral-400 uppercase text-left leading-normal"
          >
            DEVOPS / DEVSECOPS / CLOUD · INDEPENDENT AI SYSTEMS R&D
          </motion.span>

          {/* Main Headline: each sentence rises out of its own mask */}
          <h1
            id="hero-title"
            className="text-white font-extrabold tracking-[-0.035em] text-[clamp(2.75rem,5.4vw,3.5rem)] sm:text-[clamp(3.25rem,5vw,4.4rem)] lg:text-[clamp(3.6rem,4.8vw,5.2rem)] xl:text-[clamp(3.8rem,4.5vw,5.5rem)] leading-[0.98] text-left max-w-[660px]"
          >
            <span className="line-mask">
              <span style={{ '--d': '120ms' } as React.CSSProperties}>Engineering systems.</span>
            </span>{' '}
            <span className="line-mask">
              <span style={{ '--d': '260ms' } as React.CSSProperties}>Studying persistent intelligence.</span>
            </span>
          </h1>

          {/* Subtitle / Supporting Copy */}
          <motion.p
            id="hero-subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
            className="mt-6 sm:mt-7 text-neutral-300 text-base sm:text-lg md:text-xl font-normal leading-relaxed tracking-[-0.01em] max-w-[540px] text-left"
          >
            I build secure, reliable cloud systems and independently research persistent and governed AI.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            id="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.65, ease: EASE }}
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
              className="glass-cta-primary px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-white rounded-xl cursor-pointer flex items-center justify-center no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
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
              className="glass-cta-secondary px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-white/90 rounded-xl cursor-pointer flex items-center justify-center hover:text-white no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              View Engineering Work
            </a>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll cue: a real control that moves to the first section */}
      <motion.a
        href="#what-we-do"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('what-we-do')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }}
        className="group absolute z-10 bottom-6 sm:bottom-8 left-5 sm:left-8 md:left-[4.5rem] lg:left-[6.5rem] xl:left-[7.5rem] inline-flex items-center gap-3 pl-3.5 pr-4 py-2.5 rounded-full border border-white/20 bg-black/65 whitespace-nowrap text-[10.5px] font-mono uppercase tracking-[0.22em] text-neutral-100 hover:text-white hover:border-white/45 hover:bg-black/80 transition-colors no-underline shadow-[0_8px_30px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        style={{
          WebkitBackdropFilter: 'blur(12px)',
          backdropFilter: 'blur(12px)',
          ...(reduce ? {} : { opacity: copyOpacity }),
        }}
      >
        <span aria-hidden="true" className="relative block w-px h-5 bg-white/25 overflow-hidden">
          <span
            className="absolute inset-0 bg-white"
            style={{ animation: reduce ? undefined : 'scroll-cue 2.4s cubic-bezier(0.65,0,0.35,1) infinite' }}
          />
        </span>
        <span>What I work on</span>
      </motion.a>
    </section>
  );
};
