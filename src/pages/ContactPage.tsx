import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Check, Copy } from 'lucide-react';

// The only public-facing contact address. It forwards externally to a private
// mailbox; that forwarding destination must never appear in the site code or UI.
const CONTACT_EMAIL = 'contact@ravindu.systems';

export const ContactPage: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the mailto link and visible address remain usable */
    }
  };

  return (
    <section
      id="contact-page"
      className="relative w-full bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-20 sm:pb-28 md:pb-32"
    >
      <div className="w-full max-w-[1600px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative rounded-3xl sm:rounded-[36px] border border-white/10 bg-gradient-to-b from-[#121216] to-[#08080a] px-6 sm:px-12 lg:px-20 py-12 sm:py-16 md:py-20 text-center flex flex-col items-center justify-center overflow-hidden"
          style={{
            boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 20px 50px rgba(0, 0, 0, 0.7)',
          }}
        >
          {/* Faint ambient light glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.08), transparent 70%)',
            }}
          />

          <span className="relative z-10 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase text-neutral-400">
            CONTACT
          </span>

          <h1 className="relative z-10 mt-4 text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.12] max-w-2xl">
            Let's talk about systems.
          </h1>

          <p className="relative z-10 mt-4 text-neutral-300 text-sm sm:text-base md:text-lg max-w-xl leading-relaxed">
            Get in touch about engineering, research, technical writing, or related professional conversations.
          </p>

          <div className="relative z-10 mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              id="contact-email-link"
              href={`mailto:${CONTACT_EMAIL}`}
              className="glass-cta-primary px-6 sm:px-7 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm md:text-[15px] font-medium text-white transition-all duration-300 cursor-pointer active:scale-95 flex items-center gap-2 max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <Mail size={15} className="shrink-0" />
              <span className="break-all">{CONTACT_EMAIL}</span>
            </a>

            <button
              id="contact-copy-btn"
              type="button"
              onClick={handleCopy}
              aria-label="Copy email address to clipboard"
              className="glass-cta-secondary px-4 sm:px-4.5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium text-neutral-200 hover:text-white transition-all duration-200 cursor-pointer active:scale-95 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {copied ? (
                <>
                  <Check size={15} className="text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
