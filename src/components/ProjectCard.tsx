import React from 'react';
import { motion, useTransform, MotionValue } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';

export interface ProjectItem {
  num: string;
  title: string;
  category: string;
  col1Img1: string;
  col1Img2: string;
  col2Img: string;
  desc?: string;
  buttonLabel?: string;
  role?: string;
  highlights?: string[];
  architecture?: string[];
  overview?: string;
}

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onOpenProject: (projectIndex: number, imageIndex?: number) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  progress,
  range,
  targetScale,
  onOpenProject,
}) => {
  // Staggered depth scale animation (desktop only to keep mobile touch scrolling smooth)
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <motion.div
      style={{
        top: `calc(var(--sticky-top) + ${index} * var(--sticky-step))`,
        ...(prefersReducedMotion || !isDesktopPointer ? undefined : { scale }),
      }}
      className="sticky w-full border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-8 rounded-[28px] sm:rounded-[45px] md:rounded-[60px] [--sticky-top:4.5rem] md:[--sticky-top:6.5rem] [--sticky-step:12px] sm:[--sticky-step:24px] shadow-2xl mb-[12vh] sm:mb-[15vh] last:mb-0 origin-top z-10"
    >
      {/* Top Row: Info and Action Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full mb-5 sm:mb-8 md:mb-10 gap-4">
        <div className="flex items-center gap-3.5 sm:gap-6 md:gap-8 min-w-0 w-full sm:w-auto">
          {/* Project Number */}
          <div className="font-black text-[#D7E2EA] text-[clamp(2.2rem,7vw,100px)] leading-none shrink-0">
            {project.num}
          </div>
          {/* Category and Title Stack */}
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-[#D7E2EA]/60 uppercase tracking-widest text-[11px] sm:text-sm font-light">
              {project.category}
            </span>
            <h3 className="text-[#D7E2EA] font-medium uppercase text-base sm:text-xl md:text-2xl tracking-wide">
              {project.title}
            </h3>
            {project.desc && (
              <p className="text-[#D7E2EA]/70 text-xs sm:text-sm font-light mt-1 max-w-[280px] sm:max-w-md md:max-w-lg leading-relaxed normal-case line-clamp-2 sm:line-clamp-none">
                {project.desc}
              </p>
            )}
          </div>
        </div>

        {/* Single Combined Action Button */}
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={() => onOpenProject(index, 0)}
            aria-label="View Full Case & Screenshots"
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-full border border-[#D7E2EA]/30 text-[#D7E2EA] hover:bg-[#D7E2EA]/15 hover:border-[#D7E2EA]/70 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm uppercase tracking-wider font-medium transition-all duration-200 cursor-pointer bg-[#D7E2EA]/5 min-h-[44px]"
          >
            <Maximize2 className="w-4 h-4" /> View Case & Screenshots
          </button>
        </div>
      </div>

      {/* Bottom Row: Two-Column Mockup Grid */}
      <div className="grid grid-cols-1 md:grid-cols-[40%_60%] gap-4 sm:gap-6 md:gap-8 w-full overflow-hidden">
        {/* Left Column: 2 Stacked Images */}
        <div className="flex flex-col gap-4 sm:gap-6 md:gap-8">
          <div
            onClick={() => onOpenProject(index, 0)}
            className="group relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] cursor-pointer"
            style={{ height: 'clamp(130px, 16vw, 230px)' }}
          >
            <img
              src={project.col1Img1}
              alt={`${project.title} Preview A`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-[#0C0C0C]/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 pointer-events-none">
              <span className="text-[#D7E2EA] text-xs uppercase tracking-widest font-medium border border-[#D7E2EA]/40 px-4 py-2 rounded-full bg-[#0C0C0C]/90 flex items-center gap-2">
                <Maximize2 className="w-4 h-4" /> View Full Case Details
              </span>
            </div>
          </div>

          <div
            onClick={() => onOpenProject(index, 1)}
            className="group relative w-full overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] cursor-pointer"
            style={{ height: 'clamp(160px, 22vw, 340px)' }}
          >
            <img
              src={project.col1Img2}
              alt={`${project.title} Preview B`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-[#0C0C0C]/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 pointer-events-none">
              <span className="text-[#D7E2EA] text-xs uppercase tracking-widest font-medium border border-[#D7E2EA]/40 px-4 py-2 rounded-full bg-[#0C0C0C]/90 flex items-center gap-2">
                <Maximize2 className="w-4 h-4" /> View Full Case Details
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: 1 Tall Image */}
        <div
          onClick={() => onOpenProject(index, 2)}
          className="group relative w-full h-full flex overflow-hidden rounded-[30px] sm:rounded-[40px] md:rounded-[50px] min-h-[200px] md:min-h-0 cursor-pointer"
        >
          <img
            src={project.col2Img}
            alt={`${project.title} Preview C`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-[#0C0C0C]/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 pointer-events-none">
            <span className="text-[#D7E2EA] text-xs uppercase tracking-widest font-medium border border-[#D7E2EA]/40 px-4 py-2 rounded-full bg-[#0C0C0C]/90 flex items-center gap-2">
              <Maximize2 className="w-4 h-4" /> View Full Case Details
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
