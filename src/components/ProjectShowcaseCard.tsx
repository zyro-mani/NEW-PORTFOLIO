import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface ProjectData {
  num: string;
  title: string;
  category: string;
  techStack: string[];
  desc: string;
  buttonLabel: string;
  primaryImg: string;
  secondaryImg1?: string;
  secondaryImg2?: string;
}

interface ProjectShowcaseCardProps {
  project: ProjectData;
  index: number;
}

export const ProjectShowcaseCard: React.FC<ProjectShowcaseCardProps> = ({
  project,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Track scroll position of this project section relative to viewport
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'center center', 'end start'],
  });

  // Scale down slightly and fade out as it scrolls out of center focus
  const scaleTransform = useTransform(scrollYProgress, [0, 0.5, 1], [0.94, 1, 0.94]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.5, 1], [0.35, 1, 0.35]);

  // Respect prefers-reduced-motion: bypass scale & opacity transitions when enabled
  const scale = prefersReducedMotion ? 1 : scaleTransform;
  const opacity = prefersReducedMotion ? 1 : opacityTransform;

  return (
    <div
      ref={cardRef}
      className="min-h-screen w-full flex items-center justify-center py-12 sm:py-16 md:py-24 relative select-none"
    >
      <motion.div
        style={{ scale, opacity, willChange: 'transform, opacity' }}
        className="w-full max-w-6xl mx-auto border border-[#D7E2EA]/15 bg-[#0C0C0C]/90 rounded-[32px] sm:rounded-[44px] md:rounded-[56px] p-6 sm:p-10 md:p-12 shadow-2xl overflow-hidden backdrop-blur-md"
      >
        {/* Desktop Layout: 2 Columns / Mobile: 1 Column Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-[42%_58%] gap-8 lg:gap-12 items-center w-full">
          
          {/* Left Column: Project Info & Meta (Desktop 42% / Mobile full) */}
          <div className="flex flex-col justify-between h-full space-y-6 sm:space-y-8">
            
            {/* Top Meta: Number & Category */}
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-3xl sm:text-4xl md:text-5xl font-black text-[#D7E2EA]/40 tracking-tighter">
                  {project.num}
                </span>
                <span className="text-[#D7E2EA]/50 uppercase tracking-widest text-xs font-medium px-3 py-1 rounded-full border border-[#D7E2EA]/15 bg-[#D7E2EA]/5">
                  {project.category}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-[#D7E2EA] font-black uppercase text-2xl sm:text-4xl lg:text-5xl tracking-tight leading-none pt-2">
                {project.title}
              </h3>
            </div>

            {/* Description */}
            <p className="text-[#D7E2EA]/75 font-light text-sm sm:text-base md:text-lg leading-relaxed max-w-lg">
              {project.desc}
            </p>

            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {project.techStack.map((tech, i) => (
                <span
                  key={i}
                  className="font-mono text-xs sm:text-sm text-[#D7E2EA]/80 bg-[#D7E2EA]/5 border border-[#D7E2EA]/15 px-3.5 py-1.5 rounded-full"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Right Column: Project Visual (Desktop 58% / Mobile full) */}
          <div className="w-full flex flex-col justify-center">
            <div className="group relative w-full h-[280px] sm:h-[380px] md:h-[440px] lg:h-[480px] rounded-[24px] sm:rounded-[32px] md:rounded-[40px] overflow-hidden border border-[#D7E2EA]/15 bg-[#121212] shadow-2xl flex items-center justify-center">
              
              {/* Main Primary Image */}
              <img
                src={project.primaryImg}
                alt={`${project.title} Visual`}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                loading="lazy"
              />

              {/* Secondary thumbnail overlay stack (if available) */}
              {project.secondaryImg1 && (
                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 flex gap-3 pointer-events-none">
                  <div className="w-20 h-14 sm:w-28 sm:h-20 rounded-xl overflow-hidden border border-[#D7E2EA]/30 shadow-2xl bg-black">
                    <img
                      src={project.secondaryImg1}
                      alt={`${project.title} Detail 1`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {project.secondaryImg2 && (
                    <div className="w-20 h-14 sm:w-28 sm:h-20 rounded-xl overflow-hidden border border-[#D7E2EA]/30 shadow-2xl bg-black hidden sm:block">
                      <img
                        src={project.secondaryImg2}
                        alt={`${project.title} Detail 2`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Subtle hover gradient vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0C]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
