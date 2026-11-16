import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Check, Copy, ArrowUpRight } from 'lucide-react';
import { CONTACT_CHANNELS, CONTACT_EMAIL } from '../data/profile';
import { copyText } from '../lib/clipboard';

// Topics drawn from the site's own positioning, so the page sets expectations
// without promising response times or availability that are not guaranteed.
const TOPICS = [
  { title: 'Engineering', desc: 'Cloud, platform, DevOps and DevSecOps roles or technical conversations.' },
  { title: 'Research', desc: 'Persistent and governed AI systems: memory, verification, authority boundaries.' },
  { title: 'Writing', desc: 'Questions, corrections, or responses to a published technical note.' },
];

export const ContactPage: React.FC = () => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copied = copyState === 'copied';

  const handleCopy = async () => {
    const ok = await copyText(CONTACT_EMAIL);
    setCopyState(ok ? 'copied' : 'failed');
    if (!ok) {
      // Clipboard unavailable: select the visible address so it can be copied by hand.
      const el = document.querySelector('#contact-email-link span');
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
    setTimeout(() => setCopyState('idle'), 2400);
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

          <h1 data-vt-title className="relative z-10 mt-4 text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.12] max-w-2xl">
            <span className="line-mask">
              <span style={{ '--d': '120ms' } as React.CSSProperties}>Let's talk about systems.</span>
            </span>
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
              ) : copyState === 'failed' ? (
                <>
                  <Copy size={14} />
                  <span>Address selected, press copy</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy email</span>
                </>
              )}
              <span className="sr-only" role="status">
                {copied ? 'Email address copied' : copyState === 'failed' ? 'Copy unavailable, address selected' : ''}
              </span>
            </button>
          </div>

          {/* Other verified channels */}
          <ul className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm">
            {CONTACT_CHANNELS.filter((c) => c.external).map((c) => (
              <li key={c.id}>
                <a
                  id={`contact-${c.id}-link`}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1 text-neutral-300 hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <span className="font-medium">{c.label}</span>
                  <span className="text-neutral-500">{c.value}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* What to write about, and what helps a useful reply */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {TOPICS.map((t) => (
            <a
              key={t.title}
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.title)}`}
              aria-label={`Email about ${t.title.toLowerCase()}: ${t.desc}`}
              className="glint group flex flex-col p-6 rounded-2xl border border-white/10 bg-[#0c0c0f] hover:border-white/25 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-white tracking-tight">{t.title}</h2>
                <span className="arrow-loop text-neutral-500 group-hover:text-white transition-colors">
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </span>
              <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{t.desc}</p>
              <span className="mt-4 text-[10.5px] font-mono uppercase tracking-widest text-neutral-500 group-hover:text-neutral-300 transition-colors">
                Email with this subject
              </span>
            </a>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-neutral-500 max-w-xl mx-auto leading-relaxed">
          A short note on context and what you are looking for helps. Private R&amp;D code and repositories are not
          shared publicly.
        </p>
      </div>
    </section>
  );
};
