import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Check, Sparkles, X } from 'lucide-react';

interface HeroProps {
  onExplore?: () => void;
  onContact?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExplore, onContact }) => {
  const [modalType, setModalType] = useState<'work' | 'contact' | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay policy fallback
      });
    }
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('hello@form.studio');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <main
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
            src="https://res.cloudinary.com/nlcvj5nx/video/upload/v1789579273/56678-480637377.mp4"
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
            {/* Primary Button */}
            <button
              id="cta-explore-research"
              type="button"
              onClick={() => {
                if (onExplore) {
                  onExplore();
                } else {
                  document.getElementById('selected-work')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="glass-cta-primary px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-white rounded-xl transition-all duration-300 cursor-pointer active:scale-95 flex items-center justify-center"
            >
              Explore Research
            </button>

            {/* Secondary Button */}
            <button
              id="cta-view-work"
              type="button"
              onClick={() => {
                if (onContact) {
                  onContact();
                } else {
                  document.getElementById('what-we-do')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="glass-cta-secondary px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-white/90 rounded-xl transition-all duration-300 cursor-pointer active:scale-95 flex items-center justify-center hover:text-white"
            >
              View Engineering Work
            </button>
          </motion.div>
        </div>
      </div>

      {/* Interactive Details Modal */}
      <AnimatePresence>
        {modalType && (
          <div
            id="interactive-modal-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
            onClick={() => setModalType(null)}
          >
            <motion.div
              id="interactive-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg glass-nav rounded-2xl p-6 sm:p-8 text-left border border-white/15 shadow-2xl"
            >
              {/* Close Button */}
              <button
                id="modal-close-button"
                onClick={() => setModalType(null)}
                className="absolute top-5 right-5 p-1 text-neutral-400 hover:text-white transition-colors"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              {modalType === 'work' ? (
                <div>
                  <div className="flex items-center gap-2 text-white font-medium text-lg">
                    <Sparkles size={18} className="text-neutral-300" />
                    Areas of Investigation & Systems
                  </div>
                  <p className="mt-2 text-neutral-400 text-sm">
                    Bridging production platform engineering with foundational inquiry into governed, long-term AI behavior.
                  </p>
                  <div className="mt-5 space-y-3">
                    {[
                      {
                        title: 'Memory & Identity Continuity',
                        tag: 'Active Research · Persistent AI',
                        status: 'Exploratory',
                      },
                      {
                        title: 'Governed Execution & Verification',
                        tag: 'Systems Architecture · Policy Runtime',
                        status: 'Prototype',
                      },
                      {
                        title: 'Cloud Infrastructure & DevSecOps',
                        tag: 'Production Kubernetes · CI/CD · Security',
                        status: 'Engineered',
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-all flex items-center justify-between group cursor-pointer"
                      >
                        <div>
                          <div className="text-white text-sm font-medium">{item.title}</div>
                          <div className="text-neutral-500 text-xs mt-0.5">{item.tag}</div>
                        </div>
                        <span className="text-neutral-400 text-xs px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10">
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-white font-medium text-lg">Systems & Research Inquiries</div>
                  <p className="mt-2 text-neutral-400 text-sm">
                    Sri Lanka · Remote / Global. Open to discussions on cloud infrastructure, DevSecOps, and persistent AI systems.
                  </p>
                  <div className="mt-5 p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between">
                    <div>
                      <div className="text-neutral-500 text-xs">Direct Verified Contact</div>
                      <div className="text-white text-sm font-medium mt-0.5">eduforsara@gmail.com</div>
                    </div>
                    <button
                      id="copy-email-btn"
                      type="button"
                      onClick={handleCopyEmail}
                      className="glass-pill-btn text-xs px-3 py-1.5 rounded-lg text-white flex items-center gap-1.5"
                    >
                      {copiedEmail ? (
                        <>
                          <Check size={13} className="text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <span>Copy Email</span>
                      )}
                    </button>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      id="contact-dismiss-btn"
                      type="button"
                      onClick={() => setModalType(null)}
                      className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};
