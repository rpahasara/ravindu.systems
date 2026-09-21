import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Check, Copy } from 'lucide-react';

interface ContactCtaProps {
  onContactClick?: () => void;
}

export const ContactCta: React.FC<ContactCtaProps> = ({ onContactClick }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText('eduforsara@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact-cta" className="relative w-full pt-12 sm:pt-24 md:pt-36 lg:pt-40 pb-6 sm:pb-7 md:pb-8 bg-black px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="w-full max-w-[1600px] mx-auto">
        <motion.div
          id="cta-card-container"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7 }}
          className="relative rounded-3xl sm:rounded-[36px] border border-white/10 bg-gradient-to-b from-[#121216] to-[#08080a] px-6 sm:px-12 lg:px-20 py-4 sm:py-4.5 md:py-5 lg:py-5.5 text-center flex flex-col items-center justify-center overflow-hidden"
          style={{
            boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 20px 50px rgba(0, 0, 0, 0.7)',
          }}
        >
          {/* Faint ambient light glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.08), transparent 70%)',
            }}
          />

          {/* Heading - Scaled down ~18-20% to feel compact and refined */}
          <h2 className="relative z-10 text-2xl sm:text-3xl md:text-[42px] lg:text-[52px] xl:text-[54px] font-bold tracking-tight text-white leading-[1.12] max-w-2xl">
            Let's talk about systems.
          </h2>

          {/* Supporting Text - Proportional measure & balanced 2-line desktop profile */}
          <p className="relative z-10 mt-3 sm:mt-3.5 text-neutral-300 text-xs sm:text-sm md:text-base max-w-xl leading-relaxed">
            Whether you're looking for DevOps/DevSecOps engineering, reliable cloud architecture, or discussions on persistent AI systems R&D, get in touch.
          </p>

          {/* Contact Buttons / Mail Action - Scaled down ~10-15% */}
          <div className="relative z-10 mt-4 sm:mt-4.5 flex flex-wrap items-center justify-center gap-3">
            <a
              id="cta-email-link"
              href="mailto:eduforsara@gmail.com"
              className="glass-cta-primary px-6 sm:px-7 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm md:text-[15px] font-medium text-white transition-all duration-300 cursor-pointer active:scale-95 flex items-center gap-2"
            >
              <Mail size={15} />
              <span>eduforsara@gmail.com</span>
            </a>

            <button
              id="cta-copy-email-btn"
              type="button"
              onClick={handleCopy}
              className="glass-cta-secondary px-4 sm:px-4.5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium text-neutral-200 hover:text-white transition-all duration-200 cursor-pointer active:scale-95 flex items-center gap-1.5"
              title="Copy email to clipboard"
            >
              {copied ? (
                <>
                  <Check size={15} className="text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Supporting location & collaboration availability note */}
          <span className="relative z-10 mt-3 sm:mt-3.5 text-[11px] sm:text-xs md:text-[13px] text-neutral-400 max-w-lg leading-normal">
            Sri Lanka · Available for remote work, engineering contracts, and research collaborations worldwide.
          </span>
        </motion.div>
      </div>
    </section>
  );
};
