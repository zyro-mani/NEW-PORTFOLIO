import React, { useRef, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useScroll, motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Layers, CheckCircle2, Cpu, Sparkles, Code2 } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { FadeIn } from './FadeIn';
import { ProjectCard, type ProjectItem } from './ProjectCard';
import { acquireScrollLock } from '../lib/scrollLock';

// Project 1 Images (Faculty AI Dashboard)
import p1Img1 from '../assets/project1(Faculty AI Dashboard)/Screenshot (48).webp';
import p1Img2 from '../assets/project1(Faculty AI Dashboard)/Screenshot (49).webp';
import p1Img3 from '../assets/project1(Faculty AI Dashboard)/Screenshot (47).webp';

// Project 2 Images (Portfolio)
import p2Img1 from '../assets/project2(portfolio)/Screenshot (50).webp';
import p2Img2 from '../assets/project2(portfolio)/Screenshot (51).webp';
import p2Img3 from '../assets/project2(portfolio)/Old portfolio(project).webp';

// Project 3 Images (Heart Disease Prediction)
import p3Img1 from '../assets/project3(Heart Disease Prediction)/WhatsApp Image 2026-07-15 at 6.28.35 PM.webp';
import p3Img2 from '../assets/project3(Heart Disease Prediction)/WhatsApp Image 2026-07-15 at 6.30.19 PM.webp';
import p3Img3 from '../assets/project3(Heart Disease Prediction)/Heart Disease(project).webp';

// Project 4 Images (Smart Campus App)
import p4Img1 from '../assets/project4(Smart campus app)/WhatsApp Image 2026-07-15 at 6.41.27 PM.webp';
import p4Img2 from '../assets/project4(Smart campus app)/WhatsApp Image 2026-07-15 at 6.41.28 PM.webp';
import p4Img3 from '../assets/project4(Smart campus app)/Smart Campus(project).webp';

export const PROJECTS: ProjectItem[] = [
  {
    num: '01',
    title: 'Faculty AI Dashboard',
    category: 'Client | Next.js - Python - ML - SQL',
    role: 'Lead Full-Stack & ML Architect',
    desc: 'AI-powered academic risk intelligence platform. Key features: Student Performance Analytics, Attendance Analytics, Backlog Predictor, and an integrated SQL Query Chatbot.',
    overview: 'An institutional AI platform designed to aggregate academic risk indicators across departments. By analyzing student performance, attendance patterns, and historical backlog data, the platform provides predictive intelligence to faculty members before academic drop-outs occur.',
    highlights: [
      'Student Performance & Risk Telemetry Matrix',
      'AI Backlog & Academic Failure Predictor',
      'Integrated Natural Language SQL Query Chatbot',
      'Automated Faculty Notification & Alerting Hub',
    ],
    architecture: ['Next.js 14', 'Python Fast-API', 'Scikit-Learn ML', 'PostgreSQL', 'Tailwind CSS'],
    col1Img1: p1Img1,
    col1Img2: p1Img2,
    col2Img: p1Img3,
  },
  {
    num: '02',
    title: 'Creative Portfolio',
    category: 'Personal | React - TS - Tailwind - Motion',
    role: 'Creative Developer & UI Architect',
    desc: 'Premium developer portfolio showcasing interactive digital experiences, clean design systems, and responsive scroll storytelling.',
    overview: 'A high-craft developer portfolio built to deliver cinematic web experiences. Features an interactive identity reveal loader, live canvas ASCII hand sampling with cursor light clusters, full-screen certification modals, and smooth smooth-scroll orchestration.',
    highlights: [
      'Identity Reveal Signature Loader (Framer Motion + GSAP)',
      'Live Canvas ASCII Art Sampling with Cursor Light Clusters',
      'Stacking Depth Project Cards & Fullscreen Lightbox View',
      'Fullscreen Certification Credentials Viewer',
    ],
    architecture: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'GSAP'],
    col1Img1: p2Img1,
    col1Img2: p2Img2,
    col2Img: p2Img3,
  },
  {
    num: '03',
    title: 'Heart Disease Prediction',
    category: 'Personal | Python - Machine Learning',
    role: 'ML Engineer',
    desc: 'Machine learning model for predicting heart disease. Built with Python, Pandas, and Scikit-Learn to analyze patient health indicators.',
    overview: 'A clinical diagnostic assistant model engineered to evaluate patient health metrics (blood pressure, cholesterol, resting heart rate, ST depression) to predict early cardiovascular disease probability.',
    highlights: [
      'Clinical Health Metric Telemetry Evaluation',
      'Random Forest & Logistic Regression Models (92%+ accuracy)',
      'Feature Importance & Clinical Risk Factor Matrix',
      'Automated Diagnostic Summary Generation',
    ],
    architecture: ['Python 3.11', 'Scikit-Learn', 'Pandas & NumPy', 'Matplotlib & Seaborn', 'Streamlit'],
    col1Img1: p3Img1,
    col1Img2: p3Img2,
    col2Img: p3Img3,
  },
  {
    num: '04',
    title: 'Smart Campus App',
    category: 'B.Tech Project | Mobile & Web Systems',
    role: 'Mobile Systems Architect',
    desc: 'Mobile and web campus intelligence system built to coordinate student analytics, system updates, and academic workflows.',
    overview: 'A unified mobile and web campus ecosystem engineered for educational institutions to consolidate student attendance, assignment tracking, campus announcements, and academic resource distribution into a real-time mobile app.',
    highlights: [
      'Cross-Platform Native Mobile Application (iOS & Android)',
      'Real-Time Campus News & Broadcast Hub',
      'Integrated Student Attendance & Marks Tracking',
      'Faculty-Student Communication Channel',
    ],
    architecture: ['React Native', 'Node.js Express', 'MongoDB', 'Firebase Cloud Messaging', 'Tailwind'],
    col1Img1: p4Img1,
    col1Img2: p4Img2,
    col2Img: p4Img3,
  },
];

export const ProjectsSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  
  // Single Combined Modal State
  const [activeProjectIndex, setActiveProjectIndex] = useState<number | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);

  // Track scroll progress of the entire section container for sticky stacking depth
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const openProject = (projectIndex: number, imageIndex = 0) => {
    setActiveProjectIndex(projectIndex);
    setSelectedImageIndex(imageIndex);
  };

  const closeProject = useCallback(() => {
    setActiveProjectIndex(null);
    setSelectedImageIndex(0);
  }, []);

  // Lock site scroll via shared scroll-lock & Lenis only while project modal is active
  useEffect(() => {
    if (activeProjectIndex === null) return;
    return acquireScrollLock(lenis);
  }, [activeProjectIndex, lenis]);

  const handlePrevProject = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      setActiveProjectIndex((prev) =>
        prev === null ? null : (prev - 1 + PROJECTS.length) % PROJECTS.length
      );
      setSelectedImageIndex(0);
    },
    []
  );

  const handleNextProject = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      setActiveProjectIndex((prev) =>
        prev === null ? null : (prev + 1) % PROJECTS.length
      );
      setSelectedImageIndex(0);
    },
    []
  );

  // Keyboard navigation & ESC close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeProjectIndex !== null) {
        if (e.key === 'Escape') closeProject();
        if (e.key === 'ArrowLeft') handlePrevProject();
        if (e.key === 'ArrowRight') handleNextProject();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProjectIndex, closeProject, handlePrevProject, handleNextProject]);

  const activeProject = activeProjectIndex !== null ? PROJECTS[activeProjectIndex] : null;

  // Array of images for the active project
  const activeImages = activeProject
    ? [activeProject.col1Img1, activeProject.col1Img2, activeProject.col2Img]
    : [];

  return (
    <section
      ref={containerRef}
      id="projects"
      className="bg-darkBg rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] rounded-b-[40px] sm:rounded-b-[50px] md:rounded-b-[60px] px-5 sm:px-8 md:px-10 py-20 pb-32 sm:pb-40 md:pb-48 relative z-30 overflow-visible min-h-[260vh] select-none border-t border-b border-[#D7E2EA]/15 shadow-[0_30px_80px_rgba(0,0,0,0.95)]"
    >
      <div className="max-w-5xl mx-auto">
        {/* Title */}
        <FadeIn delay={0} y={40}>
          <h2 className="hero-heading font-black uppercase text-center text-[clamp(3rem,12vw,160px)] leading-none mb-16 sm:mb-20 md:mb-28">
            Projects
          </h2>
        </FadeIn>

        {/* Stacking Project Cards list */}
        <div className="flex flex-col w-full relative">
          {PROJECTS.map((project, index) => {
            const targetScale = 1 - (PROJECTS.length - index - 1) * 0.03;
            const rangeStart = index * 0.18;
            const range: [number, number] = [rangeStart, 1];

            return (
              <ProjectCard
                key={project.num}
                project={project}
                index={index}
                progress={scrollYProgress}
                range={range}
                targetScale={targetScale}
                onOpenProject={openProject}
              />
            );
          })}
        </div>
      </div>

      {/* Fullscreen Full-Width & Full-Height Modal Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeProject && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                data-lenis-prevent="true"
                className="fixed inset-0 z-[9999] w-full h-[100dvh] bg-[#0C0C0C] text-[#D7E2EA] flex flex-col overflow-y-auto overscroll-contain select-none"
              >
                {/* Sticky Top Header Bar */}
                <div className="sticky top-0 z-30 bg-[#0C0C0C]/90 backdrop-blur-xl border-b border-[#D7E2EA]/10 px-4 sm:px-6 md:px-10 py-3 sm:py-4 flex items-center justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <span className="font-mono text-[10px] sm:text-xs text-[#D7E2EA]/60 uppercase tracking-widest border border-[#D7E2EA]/15 px-2.5 py-0.5 sm:py-1 rounded-full bg-[#D7E2EA]/5 truncate max-w-[200px] sm:max-w-none">
                        {activeProject.num} — {activeProject.category}
                      </span>
                      {activeProject.role && (
                        <span className="text-[10px] sm:text-xs text-[#D7E2EA]/80 font-medium tracking-wide flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#D7E2EA]" /> {activeProject.role}
                        </span>
                      )}
                    </div>

                    <h2 className="hero-heading font-black uppercase text-xl sm:text-3xl md:text-4xl mt-1 leading-tight truncate">
                      {activeProject.title}
                    </h2>
                  </div>

                  {/* Prev / Next Project & Close Controls */}
                  <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <div className="flex items-center gap-1 bg-[#D7E2EA]/5 border border-[#D7E2EA]/15 rounded-full p-1">
                      <button
                        onClick={handlePrevProject}
                        aria-label="Previous Project"
                        className="p-1.5 rounded-full hover:bg-[#D7E2EA]/15 text-[#D7E2EA] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                      <span className="text-[11px] sm:text-xs font-mono text-[#D7E2EA]/70 px-1.5 font-medium">
                        {String((activeProjectIndex ?? 0) + 1).padStart(2, '0')}/{String(PROJECTS.length).padStart(2, '0')}
                      </span>
                      <button
                        onClick={handleNextProject}
                        aria-label="Next Project"
                        className="p-1.5 rounded-full hover:bg-[#D7E2EA]/15 text-[#D7E2EA] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                    </div>

                    <button
                      onClick={closeProject}
                      aria-label="Close Project View"
                      className="p-2 sm:p-2.5 rounded-full border border-[#D7E2EA]/20 text-[#D7E2EA] hover:bg-[#D7E2EA]/10 hover:border-[#D7E2EA]/60 transition-all duration-200 cursor-pointer active:scale-95"
                    >
                      <X className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Main Content Container */}
                <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 py-6 sm:py-8 flex flex-col gap-6 sm:gap-10 flex-1">
                  
                  {/* 1. Large Screenshot Viewer & Gallery Switcher */}
                  <div className="flex flex-col items-center w-full bg-[#080808] border border-[#D7E2EA]/15 rounded-[20px] sm:rounded-[36px] p-3 sm:p-6 md:p-8 relative overflow-hidden shadow-2xl">
                    
                    {/* Active Screenshot Display */}
                    <div className="relative w-full flex items-center justify-center min-h-[220px] sm:min-h-[440px] lg:min-h-[540px]">
                      <motion.img
                        key={`${activeProject.num}-${selectedImageIndex}`}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.25 }}
                        src={activeImages[selectedImageIndex]}
                        alt={`${activeProject.title} Screenshot ${selectedImageIndex + 1}`}
                        decoding="async"
                        className="max-h-[60vh] sm:max-h-[70vh] max-w-full w-auto h-auto object-contain rounded-[12px] sm:rounded-[16px] shadow-2xl"
                      />

                      {/* Screenshot Prev/Next Overlay Buttons */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex((prev) => (prev - 1 + activeImages.length) % activeImages.length);
                        }}
                        aria-label="Previous Screenshot"
                        className="absolute left-1.5 sm:left-4 p-2 sm:p-3 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C]/85 text-[#D7E2EA] hover:bg-[#D7E2EA]/20 transition-all cursor-pointer shadow-lg active:scale-95"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex((prev) => (prev + 1) % activeImages.length);
                        }}
                        aria-label="Next Screenshot"
                        className="absolute right-1.5 sm:right-4 p-2 sm:p-3 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C]/85 text-[#D7E2EA] hover:bg-[#D7E2EA]/20 transition-all cursor-pointer shadow-lg active:scale-95"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
                      </button>
                    </div>

                    {/* Screenshot Thumbnails Strip */}
                    <div className="flex items-center justify-center gap-2 sm:gap-4 mt-4 sm:mt-6 flex-wrap">
                      {activeImages.map((imgSrc, imgIdx) => (
                        <button
                          key={imgIdx}
                          onClick={() => setSelectedImageIndex(imgIdx)}
                          aria-label={`View screenshot ${imgIdx + 1}`}
                          className={`relative rounded-[10px] sm:rounded-[14px] overflow-hidden border-2 transition-all duration-200 cursor-pointer w-16 h-11 sm:w-28 sm:h-20 ${
                            selectedImageIndex === imgIdx
                              ? 'border-[#D7E2EA] scale-105 shadow-xl ring-2 ring-[#D7E2EA]/30'
                              : 'border-[#D7E2EA]/20 opacity-50 hover:opacity-90'
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={`Thumbnail ${imgIdx + 1}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Structured Information Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left 2 Cols: Deep Overview & Technical Highlights */}
                    <div className="lg:col-span-2 flex flex-col gap-8">
                      {/* Overview */}
                      <div className="bg-[#121212]/80 border border-[#D7E2EA]/10 p-6 sm:p-8 rounded-[24px] flex flex-col gap-3">
                        <span className="text-[#D7E2EA]/60 uppercase tracking-widest text-xs font-mono flex items-center gap-2">
                          <Layers className="w-4 h-4 text-[#D7E2EA]" /> Project Overview
                        </span>
                        <p className="text-[#D7E2EA]/85 text-sm sm:text-base leading-relaxed font-light">
                          {activeProject.overview || activeProject.desc}
                        </p>
                      </div>

                      {/* Technical Highlights / Features */}
                      {activeProject.highlights && (
                        <div className="bg-[#121212]/80 border border-[#D7E2EA]/10 p-6 sm:p-8 rounded-[24px] flex flex-col gap-4">
                          <span className="text-[#D7E2EA]/60 uppercase tracking-widest text-xs font-mono flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#D7E2EA]" /> Key Architectural Features & Highlights
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {activeProject.highlights.map((highlight, hIdx) => (
                              <div
                                key={hIdx}
                                className="flex items-start gap-3 p-3.5 rounded-[16px] bg-[#080808]/70 border border-[#D7E2EA]/10"
                              >
                                <span className="p-1 rounded-full bg-[#D7E2EA]/10 text-[#D7E2EA] shrink-0 mt-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-[#D7E2EA]/80 text-xs sm:text-sm font-light leading-snug">
                                  {highlight}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Col: Stack & Architecture Badges */}
                    <div className="flex flex-col gap-6">
                      <div className="bg-[#121212]/80 border border-[#D7E2EA]/10 p-6 sm:p-8 rounded-[24px] flex flex-col gap-4">
                        <span className="text-[#D7E2EA]/60 uppercase tracking-widest text-xs font-mono flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-[#D7E2EA]" /> Tech Architecture & Stack
                        </span>
                        
                        <div className="flex flex-wrap gap-2.5">
                          {(activeProject.architecture || activeProject.category.split('|')[1]?.split('-') || ['React', 'TypeScript', 'Tailwind']).map((tech, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-3.5 py-1.5 rounded-full bg-[#D7E2EA]/5 border border-[#D7E2EA]/20 text-[#D7E2EA] text-xs sm:text-sm font-mono flex items-center gap-1.5"
                            >
                              <Code2 className="w-3 h-3 text-[#D7E2EA]/60" /> {tech.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Bar Controls & Navigation Footer */}
                <div className="border-t border-[#D7E2EA]/10 bg-[#0C0C0C]/90 backdrop-blur-xl px-6 sm:px-10 py-4 flex items-center justify-between z-20">
                  <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-[#D7E2EA]/50">
                    <span>Use <kbd className="px-2 py-0.5 bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 rounded text-[#D7E2EA]/80">←</kbd> <kbd className="px-2 py-0.5 bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 rounded text-[#D7E2EA]/80">→</kbd> to switch project</span>
                    <span>•</span>
                    <span>Press <kbd className="px-2 py-0.5 bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 rounded text-[#D7E2EA]/80">ESC</kbd> to exit</span>
                  </div>

                  <button
                    onClick={closeProject}
                    className="rounded-full border border-[#D7E2EA]/20 px-5 py-2 text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer font-medium uppercase tracking-wider"
                  >
                    Close View
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
