import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { toPath } from '../lib/routes';

import aiSystemsResearchImg from '../assets/images/ai_systems_research.webp';
import cloudPlatformImg from '../assets/images/cloud_platform_engineering.webp';

type NavigateFn = (
  page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread',
  param?: string,
) => void;

interface SelectedWorkProps {
  onNavigate?: NavigateFn;
}

export const SelectedWork: React.FC<SelectedWorkProps> = ({ onNavigate }) => {
  // Navigation cards are real links: a click is intercepted for reload-free SPA
  // navigation, while keyboard (Enter), "open in new tab" and screen-reader link
  // semantics all work natively.
  const linkTo = (page: Parameters<NavigateFn>[0], param?: string) => ({
    href: toPath(page, param),
    onClick: (e: React.MouseEvent) => {
      if (onNavigate) {
        e.preventDefault();
        onNavigate(page, param);
      }
    },
  });

  return (
    <section id="selected-work" className="relative w-full py-24 sm:py-32 md:py-36 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Section Header - Tighter Line-height & Controlled Width */}
        <div className="text-center flex flex-col items-center">
          <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
            SELECTED RESEARCH & WORK
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.04] max-w-xl text-center">
            Questions I investigate.
            <br />
            Systems I build.
          </h2>
        </div>

        {/* 2 Showcase Projects - Expansive Editorial 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 xl:gap-10 mt-16 sm:mt-20">
          {/* Project 01: Memory & Continuity */}
          <motion.a
            id="project-memory-continuity"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            aria-label="Open Memory & Continuity research thread"
            {...linkTo('thread', 'thread-01')}
            className="group rounded-2xl sm:rounded-3xl border border-white/10 bg-[#0b0b0e] overflow-hidden flex flex-col transition-all duration-300 hover:border-white/20 cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            style={{
              boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06), 0 10px 30px rgba(0, 0, 0, 0.5)',
            }}
          >
            {/* Visual Container */}
            <div className="w-full aspect-[4/3] sm:aspect-[16/11] relative overflow-hidden bg-black flex items-center justify-center">
              <img
                src={aiSystemsResearchImg}
                alt="Human hand and a glowing robotic hand reaching toward each other beside an ethereal feminine AI figure"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-6 sm:p-8 lg:p-10 flex flex-col justify-end">
                <span className="text-[10.5px] font-semibold tracking-[0.25em] text-neutral-300 uppercase">
                  AI SYSTEMS RESEARCH
                </span>
                <p className="mt-2 text-xs sm:text-sm lg:text-base text-neutral-300 line-clamp-2 max-w-lg leading-relaxed">
                  Researching when persistent AI should trust memory, how contradictions should be reconciled, and what continuity means over time.
                </p>
              </div>
            </div>

            {/* Project Label Footer */}
            <div className="p-5 sm:p-6 lg:p-7 flex items-center justify-between border-t border-white/[0.08] bg-[#0c0c0f]">
              <span className="text-neutral-300 text-xs sm:text-sm lg:text-[15px] font-medium tracking-tight">
                01 / Memory & Continuity, AI systems research
              </span>
              <div className="text-neutral-400 group-hover:text-white transition-colors duration-200">
                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
            </div>
          </motion.a>

          {/* Project 02: Cloud Platform Engineering */}
          <motion.a
            id="project-cloud-platform"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            aria-label="Open Cloud & Platform Engineering work"
            {...linkTo('work')}
            className="group rounded-2xl sm:rounded-3xl border border-white/10 bg-[#0b0b0e] overflow-hidden flex flex-col transition-all duration-300 hover:border-white/20 cursor-pointer no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            style={{
              boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06), 0 10px 30px rgba(0, 0, 0, 0.5)',
            }}
          >
            {/* Editorial Showcase with Architecture & Typography */}
            <div className="w-full aspect-[4/3] sm:aspect-[16/11] relative overflow-hidden bg-[#e5e5e7] flex flex-row items-stretch text-black">
              {/* Left Editorial text */}
              <div className="w-1/2 p-6 sm:p-8 md:p-10 lg:p-12 xl:p-14 flex flex-col justify-between z-10">
                <div>
                  <h4 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-semibold tracking-tight text-neutral-900 leading-snug">
                    Cloud Platform Engineering.
                  </h4>
                  <div className="mt-4 sm:mt-5 flex flex-col space-y-2">
                    <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.2em] text-neutral-500 uppercase">
                      INFRASTRUCTURE · DEVSECOPS · RELIABILITY
                    </span>
                    <div className="w-8 h-[1.5px] bg-neutral-400" />
                  </div>
                </div>
                <p className="text-neutral-700 text-xs sm:text-sm leading-relaxed hidden sm:block max-w-sm">
                  Exploring infrastructure, delivery, security, reliability, observability, and evidence-driven deployment practices.
                </p>
              </div>

              {/* Right Architectural image */}
              <div className="w-1/2 h-full relative overflow-hidden">
                <img
                  src={cloudPlatformImg}
                  alt="Glowing digital cloud and data cubes above server racks in a dark data center"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
            </div>

            {/* Project Label Footer */}
            <div className="p-5 sm:p-6 lg:p-7 flex items-center justify-between border-t border-white/[0.08] bg-[#0c0c0f]">
              <span className="text-neutral-300 text-xs sm:text-sm lg:text-[15px] font-medium tracking-tight">
                02 / Cloud Platform Engineering, Systems & reliability
              </span>
              <div className="text-neutral-400 group-hover:text-white transition-colors duration-200">
                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
            </div>
          </motion.a>
        </div>
      </div>
    </section>
  );
};
