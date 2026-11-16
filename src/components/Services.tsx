import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

// Imported generated 3D visual assets and video loops (preserved as temporary placeholders)
import persistentAiVideo from '../assets/videos/persistent_ai_loop.mp4';
import devSecOpsVideo from '../assets/videos/devsecops_loop.mp4';

interface DisciplineItem {
  number: string;
  discipline: string;
  tag: string;
  title: string;
  description: string;
  targetPage: 'research' | 'work';
  href: string;
  image?: string;
  fallbackImage?: string;
  video?: string;
  fallbackVideo?: string;
  alt: string;
  unframed?: boolean;
  isPrimaryResearch?: boolean;
  blend?: 'screen' | 'lighten';
  // Square source that should be contained (not cropped) on >=sm, matching the
  // original object-contain treatment of card 01's media.
  containMedia?: boolean;
}

// Large, edge-only feather so the media dissolves into the glass instead of ending
// at a hard rectangle. Broad and subtle, never reads as a circular spotlight.
const MEDIA_MASK =
  'radial-gradient(ellipse 108% 104% at 50% 47%, #000 58%, rgba(0,0,0,0.85) 76%, rgba(0,0,0,0.45) 89%, transparent 100%)';

const disciplines: DisciplineItem[] = [
  {
    number: '01',
    discipline: 'R&D',
    tag: 'ACTIVE RESEARCH',
    title: 'Persistent AI Systems',
    description: 'Research into memory, identity, governance, verification, continuity, and long-term AI behavior.',
    targetPage: 'research',
    href: '/research',
    // Optimized local MP4 loop (replaces the ~2 MB animated GIF; same 500x500 visual,
    // contained not cropped, screen-blended into the glass — see containMedia below).
    video: persistentAiVideo,
    containMedia: true,
    alt: 'Persistent AI systems dynamic visual loop',
    unframed: true,
    isPrimaryResearch: true,
  },
  {
    number: '02',
    discipline: 'ENGINEERING',
    tag: 'PRODUCTION SYSTEMS',
    title: 'Cloud & Platform Engineering',
    description: 'Reliable infrastructure, CI/CD, automation, Kubernetes, observability, and cloud architecture.',
    targetPage: 'work',
    href: '/work',
    video: 'https://res.cloudinary.com/nlcvj5nx/video/upload/v1789732093/nonoiastudio_pindown.io_1789732064.mp4',
    alt: 'Cloud and platform engineering infrastructure visual loop',
    unframed: true,
  },
  {
    number: '03',
    discipline: 'SECURITY',
    tag: 'ASSURANCE & RESILIENCE',
    title: 'DevSecOps & Security',
    description: 'Security integrated into infrastructure, delivery pipelines, cloud systems, and engineering workflows.',
    targetPage: 'work',
    href: '/work',
    video: 'https://res.cloudinary.com/nlcvj5nx/video/upload/v1789730154/dmitrykovalev_pindown.io_1789730065.mp4',
    fallbackVideo: devSecOpsVideo,
    alt: 'DevSecOps and system security architecture visual loop',
    unframed: true,
    blend: 'lighten',
  },
];

interface DisciplineCardProps {
  item: DisciplineItem;
  index: number;
  onNavigate?: (page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread', param?: string) => void;
}

const DisciplineCard: React.FC<DisciplineCardProps> = ({ item, index, onNavigate }) => {
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleMediaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    });
  };

  const handleMediaMouseLeave = () => {
    setMousePos(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.12 }}
      className="h-full"
    >
      <a
        id={`discipline-card-${index + 1}`}
        href={item.href}
        onClick={(e) => {
          if (onNavigate) {
            e.preventDefault();
            onNavigate(item.targetPage);
          }
        }}
        aria-label={`Explore ${item.title}: ${item.description}`}
        className={`group relative rounded-2xl sm:rounded-3xl border transition-all duration-300 flex flex-col justify-between h-full p-6 sm:p-7 lg:p-8 overflow-hidden select-none no-underline text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 active:scale-[0.99] ${
          item.isPrimaryResearch
            ? 'border-white/[0.14] bg-[#0c0e14]/90 glint hover:border-white/30 hover:bg-[#11131c]'
            : 'border-white/[0.09] bg-[#0a0c10]/90 glint hover:border-white/25 hover:bg-[#101219]'
        } hover:-translate-y-[2px]`}
        style={{
          boxShadow: item.isPrimaryResearch
            ? 'inset 0 1px 0 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.02), 0 14px 40px rgba(0, 0, 0, 0.55)'
            : 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 12px 36px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div>
          {/* Card Top Metadata & Restrained Affordance Lockup */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-medium text-white/90 tracking-wider">
                {item.number}
              </span>
              <span className="text-[11px] font-mono text-neutral-400">//</span>
              <span className="text-[10.5px] font-mono font-medium tracking-widest text-neutral-400 group-hover:text-neutral-200 transition-colors uppercase">
                {item.discipline}
              </span>
              {item.isPrimaryResearch && (
                <span className="ml-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-medium tracking-wider bg-white/10 text-white border border-white/15">
                  R&amp;D
                </span>
              )}
            </div>

            {/* Restrained Circular Entry Affordance */}
            <div
              className="w-8 h-8 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center text-neutral-400 transition-all duration-300 group-hover:border-white/30 group-hover:bg-white/15 group-hover:text-white group-hover:translate-x-[1px] group-hover:-translate-y-[1px] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] shrink-0"
              aria-hidden="true"
            >
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-105" />
            </div>
          </div>

          {/* Unified Media Stage, media composited directly into the glass (no black box) */}
          <div
            onMouseMove={handleMediaMouseMove}
            onMouseLeave={handleMediaMouseLeave}
            className="relative w-full aspect-[4/3] sm:aspect-[16/11] mt-5 sm:mt-6 flex items-center justify-center"
          >
            {/* z1: Media Element, blended so black dissolves into the glass, silver stays.
                Feathered edges prevent any hard rectangular boundary. */}
            {item.video ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label={item.alt}
                style={{
                  mixBlendMode: item.blend ?? 'screen',
                  maskImage: MEDIA_MASK,
                  WebkitMaskImage: MEDIA_MASK,
                }}
                className={`relative z-[1] w-full h-full object-cover ${item.containMedia ? 'sm:object-contain' : ''} transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:contrast-[1.03] group-hover:brightness-[1.05] select-none pointer-events-none`}
              >
                <source src={item.video} type="video/mp4" />
                {item.fallbackVideo && <source src={item.fallbackVideo} type="video/mp4" />}
              </video>
            ) : (
              <img
                src={item.image}
                alt={item.alt}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                    e.currentTarget.src = item.fallbackImage;
                  }
                }}
                style={{
                  mixBlendMode: item.blend ?? 'screen',
                  maskImage: MEDIA_MASK,
                  WebkitMaskImage: MEDIA_MASK,
                }}
                className="relative z-[1] w-full h-full object-cover sm:object-contain transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:contrast-[1.03] group-hover:brightness-[1.05] select-none pointer-events-none"
              />
            )}

            {/* Restrained Optical Micro-Lens (desktop cursor inspection within media only) */}
            {mousePos && !prefersReducedMotion && (
              <div
                className="hidden lg:block pointer-events-none absolute w-[110px] h-[110px] rounded-full border border-white/20 bg-white/[0.04] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 z-20 shadow-[inset_0_1px_2px_rgba(255,255,255,0.3),0_0_20px_rgba(255,255,255,0.06)] backdrop-blur-[0.5px]"
                style={{
                  left: mousePos.x,
                  top: mousePos.y,
                }}
                aria-hidden="true"
              />
            )}
          </div>

          {/* Discipline Title & Description with Locked Alignment */}
          <div className="mt-5 sm:mt-6">
            <h3 className="text-lg sm:text-xl lg:text-[21px] font-medium text-white tracking-tight leading-snug group-hover:text-white transition-colors">
              {item.title}
            </h3>
            <p className="mt-2 text-neutral-400 text-xs sm:text-[13.5px] font-normal leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>

        {/* Card Footer Tag & Subtle Affordance Line */}
        <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-neutral-400 group-hover:text-neutral-300 transition-colors">
          <span className="text-[10px] sm:text-[11px] tracking-wider text-neutral-400 uppercase font-mono">
            {item.tag}
          </span>
          <span className="text-[10.5px] font-mono tracking-widest text-neutral-400 group-hover:text-white flex items-center gap-1.5 transition-colors uppercase font-medium">
            EXPLORE{' '}
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </a>
    </motion.div>
  );
};

interface ServicesProps {
  onNavigate?: (page: 'home' | 'research' | 'work' | 'writing' | 'about' | 'article' | 'thread', param?: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onNavigate }) => {
  return (
    <section id="what-we-do" className="relative w-full py-28 sm:py-36 md:py-40 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Section Header - Calm & Editorial */}
        <div className="text-center flex flex-col items-center max-w-[760px] mx-auto">
          <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
            WHAT I WORK ON
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.08] max-w-[720px]">
            Engineering systems.
            <br className="hidden sm:inline" />
            Researching what comes next.
          </h2>
          <p className="mt-4 text-neutral-400 text-sm sm:text-base font-normal max-w-lg leading-relaxed">
            My work spans AI-systems research, cloud and platform engineering, and security.
          </p>
        </div>

        {/* 3 Column Discipline Cards - Architectural Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 xl:gap-10 mt-16 sm:mt-20">
          {disciplines.map((item, index) => (
            <DisciplineCard
              key={item.title}
              item={item}
              index={index}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

