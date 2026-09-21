import React from 'react';
import { motion } from 'motion/react';

const steps = [
  {
    number: '01',
    title: 'Question',
    description: 'Interrogate assumptions, define boundary conditions, specify constraints, and clarify the problem space before writing code.',
  },
  {
    number: '02',
    title: 'Build',
    description: 'Engineer modular, resilient, maintainable systems with clean interfaces, security by default, and continuous validation.',
  },
  {
    number: '03',
    title: 'Verify',
    description: 'Test against real-world failures, evaluate edge cases, measure operational reality, and document findings honestly.',
  },
];

export const Approach: React.FC = () => {
  return (
    <section id="approach" className="relative w-full pt-20 sm:pt-26 md:pt-30 pb-16 sm:pb-20 md:pb-24 bg-black text-white px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Section Header - Modest scale & calm separation */}
        <div className="text-center flex flex-col items-center max-w-2xl mx-auto">
          <span className="text-neutral-400 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
            HOW I WORK
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
            Question. Build. Verify.
          </h2>
          <p className="mt-3.5 text-neutral-400 text-sm sm:text-base font-normal max-w-lg leading-relaxed">
            Grounding complex systems in first principles, measurable reality, and rigorous verification.
          </p>
        </div>

        {/* 3 Step Columns with substantial negative space and comfortable line lengths */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 md:gap-14 lg:gap-18 xl:gap-24 mt-14 sm:mt-16 md:mt-20">
          {steps.map((step, idx) => (
            <motion.div
              key={step.number}
              id={`approach-step-${step.number}`}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: idx * 0.15 }}
              className="flex flex-col"
            >
              {/* Divider line */}
              <div className="w-full h-[1px] bg-white/15 mb-6 sm:mb-7" />

              {/* Step indicator */}
              <span className="text-[11px] font-medium text-neutral-400 tracking-widest uppercase">
                {step.number}
              </span>

              {/* Step Title */}
              <h3 className="mt-3 text-lg sm:text-xl lg:text-2xl font-semibold text-white tracking-tight">
                {step.title}
              </h3>

              {/* Step Description */}
              <p className="mt-2.5 sm:mt-3 text-neutral-400 text-xs sm:text-sm lg:text-[15px] font-normal leading-relaxed max-w-md lg:max-w-lg">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
