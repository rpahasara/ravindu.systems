import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import thesisPoster from '../assets/images/research_thesis_poster.webp';

// Production video source (remote Cloudinary — intentionally not committed to the repo)
const THESIS_VIDEO_SRC =
  'https://res.cloudinary.com/nlcvj5nx/video/upload/v1789998311/17087-278405152.mp4';

export const FeatureBanner: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inViewRef = useRef(false);

  // Below-the-fold performance: only play while the card is near/in view and the
  // tab is visible. Pause otherwise so the video never burns resources off-screen.
  useEffect(() => {
    if (prefersReducedMotion) return; // reduced motion: never autoplay
    const card = cardRef.current;
    const video = videoRef.current;
    if (!card || !video) return;

    const tryPlay = () => {
      if (inViewRef.current && document.visibilityState === 'visible') {
        video.play().catch(() => {});
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewRef.current = entry.isIntersecting;
          if (entry.isIntersecting) tryPlay();
          else video.pause();
        }
      },
      { rootMargin: '200px 0px', threshold: 0.1 }
    );
    io.observe(card);

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') video.pause();
      else tryPlay();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="philosophy"
      className="relative w-full py-20 sm:py-28 md:py-32 bg-black px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20"
    >
      <div className="w-full max-w-[1600px] mx-auto">
        <motion.div
          ref={cardRef}
          id="feature-banner-card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7 }}
          className="thesis-card group relative flex overflow-hidden rounded-3xl sm:rounded-[36px] bg-[#07080a] shadow-2xl min-h-[440px] md:min-h-[480px] lg:min-h-[468px]"
          style={{
            boxShadow:
              'inset 0 1px 0 0 rgba(255,255,255,0.09), inset 0 0 0 1px rgba(255,255,255,0.045), 0 24px 60px rgba(0,0,0,0.6)',
          }}
        >
          {/* Asymmetric cinematic treatment. The video is graded near-sharp and a touch
              brighter — that is the exposed "system field" on the right. A left-masked
              backdrop blur softens only the text side; the right stays crisp. A whisper
              clarity/brightness lift on desktop hover only. */}
          <style>{`
            .thesis-media{filter:saturate(0.2) brightness(0.62) contrast(0.98) blur(0.4px);transform:scale(1.04);transition:filter .6s ease}
            .thesis-blur{backdrop-filter:blur(4.5px);-webkit-backdrop-filter:blur(4.5px);background:rgba(0,0,0,0.06);transition:backdrop-filter .6s ease,-webkit-backdrop-filter .6s ease}
            @media (hover:hover){
              .thesis-card:hover .thesis-media{filter:saturate(0.24) brightness(0.66) contrast(1) blur(0.3px)}
              .thesis-card:hover .thesis-blur{backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
            }
            /* Verification pulse: signal → verification → stable state */
            .thesis-trace{fill:none;stroke:#c9ccd2;stroke-width:1.4;opacity:.1}
            .thesis-signal{fill:none;stroke:#eff1f4;stroke-width:1.7;stroke-linecap:round;stroke-dasharray:7 260;opacity:0;filter:drop-shadow(0 0 1.2px rgba(255,255,255,.28));animation:thesisSignal 5.4s cubic-bezier(.45,0,.2,1) infinite}
            .thesis-node{fill:#e9ebee;opacity:.14;animation:thesisNode 5.4s cubic-bezier(.45,0,.2,1) infinite}
            .thesis-node-dim{fill:#aeb2b8;opacity:.09}
            @keyframes thesisSignal{0%{stroke-dashoffset:7;opacity:0}12%{opacity:.5}68%{opacity:.5}90%{stroke-dashoffset:-100;opacity:.14}100%{stroke-dashoffset:-100;opacity:0}}
            @keyframes thesisNode{0%,72%{opacity:.13}92%{opacity:.52}100%{opacity:.16}}
            @media (prefers-reduced-motion:reduce){.thesis-signal,.thesis-node{animation:none;opacity:.12}}
          `}</style>

          {/* Full-bleed cinematic surface — the video IS the card */}
          {prefersReducedMotion ? (
            <img
              src={thesisPoster}
              alt=""
              aria-hidden="true"
              className="thesis-media absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : (
            <video
              ref={videoRef}
              className="thesis-media absolute inset-0 h-full w-full object-cover object-center"
              muted
              loop
              playsInline
              preload="metadata"
              poster={thesisPoster}
              aria-hidden="true"
            >
              <source src={THESIS_VIDEO_SRC} type="video/mp4" />
            </video>
          )}

          {/* Left-biased softness: blur only accumulates over the text side, dissolving
              to sharp before the system field (mask, not a uniform blur) */}
          <div
            aria-hidden="true"
            className="thesis-blur pointer-events-none absolute inset-0"
            style={{
              maskImage:
                'linear-gradient(to right, #000 0%, #000 42%, rgba(0,0,0,0) 70%)',
              WebkitMaskImage:
                'linear-gradient(to right, #000 0%, #000 42%, rgba(0,0,0,0) 70%)',
            }}
          />

          {/* Atmospheric darkness accumulating behind the text — feathered, never a panel,
              and clearing by ~two-thirds so the right stays a visible system field */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.9) 30%, rgba(0,0,0,0.62) 44%, rgba(0,0,0,0.25) 55%, rgba(0,0,0,0) 66%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(130% 150% at 8% 50%, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.3) 30%, rgba(0,0,0,0) 54%)',
            }}
          />
          {/* Stacked layout (mobile + portrait tablet): strengthen bottom-up darkness
              so the full-width text stays legible over the cinematic field */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 lg:hidden"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.85) 26%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.2) 78%, rgba(0,0,0,0) 100%)',
            }}
          />

          {/* Verification pulse — restrained silver signal over the right system field */}
          {!prefersReducedMotion && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[58%] opacity-90 lg:block"
              viewBox="0 0 600 360"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
            >
              <path className="thesis-trace" d="M30 245 H170 V150 H320 V205 H470" />
              <path className="thesis-trace" d="M320 205 V285 H430" />
              <circle className="thesis-node-dim" cx="170" cy="150" r="3" />
              <circle className="thesis-node-dim" cx="320" cy="205" r="3" />
              <circle className="thesis-node-dim" cx="430" cy="285" r="2.6" />
              <path
                className="thesis-signal"
                pathLength={100}
                d="M30 245 H170 V150 H320 V205 H470"
              />
              <circle className="thesis-node" cx="470" cy="205" r="5.2" />
            </svg>
          )}

          {/* Restrained top specular hairline + faint right edge — macOS-style material */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent"
          />

          {/* Thesis copy — left-biased, sitting directly on the cinematic field (no panel) */}
          <div className="relative z-10 flex w-full flex-col justify-end p-8 sm:p-12 lg:w-[47%] lg:justify-center lg:p-16 xl:p-20">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-neutral-300">
              Research Thesis
            </span>
            <h3 className="mt-4 sm:mt-5 text-2xl sm:text-3xl lg:text-[1.9rem] xl:text-[2.15rem] font-bold tracking-tight text-white leading-[1.15] text-balance">
              Persistent intelligence should remain governable, verifiable, and continuous.
            </h3>
            <p className="mt-5 sm:mt-6 max-w-md text-sm sm:text-base font-normal leading-relaxed text-neutral-300/90">
              Increasing capability should not require sacrificing identity continuity, truthfulness, user authority, privacy, safety, or trust.
            </p>
            <span className="mt-7 sm:mt-8 text-[10px] sm:text-[10.5px] font-mono uppercase tracking-[0.3em] text-neutral-500">
              Continuity / Governance / Verification
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
