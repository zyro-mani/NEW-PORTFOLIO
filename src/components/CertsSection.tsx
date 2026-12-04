import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Maximize2, ShieldCheck } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { FadeIn } from './FadeIn';
import { acquireScrollLock } from '../lib/scrollLock';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';

import tataCert from '../assets/Tata certificate.webp';
import googleCert1 from '../assets/Google Certificate 1.webp';
import googleCert2 from '../assets/Google Certificate 2.webp';
import frontendCert from '../assets/frontend certificate.webp';
import internshipCert from '../assets/internship certificate of techvolt.webp';
import linkedinCert from '../assets/LinkedIN certificate.webp';
import cbmCert from '../assets/CBM certificate.png';
import cloudCert from '../assets/cloud certificate.jpeg';
import hpCert from '../assets/Hp certificate.jpeg';
import microsoftCert from '../assets/Microsoft certificate.jpeg';
import palsCert from '../assets/Pals certificate.jpeg';

const CERTS = [
  {
    id: 1,
    title: 'Tata Cybersecurity Analyst',
    issuer: 'Tata Group / Forage',
    img: tataCert,
  },
  {
    id: 2,
    title: 'Google Analytics Professional',
    issuer: 'Google Analytics',
    img: googleCert1,
  },
  {
    id: 3,
    title: 'Google Play Store Listings',
    issuer: 'Google Play ',
    img: googleCert2,
  },
  {
    id: 4,
    title: 'Frontend Developer Certificate',
    issuer: 'Meta / Coursera',
    img: frontendCert,
  },
  {
    id: 5,
    title: 'Techvolt Internship Certificate',
    issuer: 'Techvolt',
    img: internshipCert,
  },
  {
    id: 6,
    title: 'Prompt Engineering Certificate  ',
    issuer: 'LinkedIn',
    img: linkedinCert,
  },
  {
    id: 7,
    title: 'Frontend Developer Internship Certificate',
    issuer: 'CBMTech Solutions',
    img: cbmCert,
  },
  {
    id: 8,
    title: 'Developing and Deploying Software in the Cloud',
    issuer: 'IBM SkillsBuild',
    img: cloudCert,
  },
  {
    id: 9,
    title: 'Strategic Planning in the AI Age',
    issuer: 'HP LIFE / HP Foundation',
    img: hpCert,
  },
  {
    id: 10,
    title: 'Microsoft Applied Skills: Create an AI agent',
    issuer: 'Microsoft',
    img: microsoftCert,
  },
  {
    id: 11,
    title: 'Systems for Large Language Models (LLMs)',
    issuer: 'PALS / IBM India Research Lab',
    img: palsCert,
  },
];

export const CertsSection: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const lenis = useLenis();
  const isDesktopPointer = useIsDesktopPointer();

  const openFullscreen = (index: number) => {
    setSelectedIndex(index);
  };

  const closeFullscreen = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  // Lock site scroll via shared scroll-lock & Lenis only while fullscreen modal is active
  useEffect(() => {
    if (selectedIndex === null) return;
    return acquireScrollLock(lenis);
  }, [selectedIndex, lenis]);

  const handlePrev = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      setSelectedIndex((prev) =>
        prev === null ? null : (prev - 1 + CERTS.length) % CERTS.length
      );
    },
    []
  );

  const handleNext = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      setSelectedIndex((prev) =>
        prev === null ? null : (prev + 1) % CERTS.length
      );
    },
    []
  );

  // Keyboard navigation & ESC close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') closeFullscreen();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, closeFullscreen, handlePrev, handleNext]);

  const activeCert = selectedIndex !== null ? CERTS[selectedIndex] : null;

  return (
    <section
      id="certs"
      className="bg-darkBg rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 md:py-28 relative z-20 overflow-hidden border-t border-[#D7E2EA]/15 select-none"
    >
      <div className="max-w-5xl mx-auto">
        {/* Title */}
        <FadeIn delay={0} y={40}>
          <h2 className="hero-heading font-black uppercase text-center text-[clamp(2rem,9.2vw,140px)] leading-none mb-16 sm:mb-20 md:mb-28">
            Certifications
          </h2>
        </FadeIn>

        {/* Certificates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full">
          {CERTS.map((cert, index) => (
            <FadeIn key={cert.id} delay={isDesktopPointer ? (index % 3) * 0.06 : 0} y={30}>
              <div
                onClick={() => openFullscreen(index)}
                className="group relative bg-[#121212]/50 border border-[#D7E2EA]/10 p-4 rounded-[24px] sm:rounded-[32px] overflow-hidden flex flex-col justify-between h-full hover:border-[#D7E2EA]/50 transition-all duration-300 shadow-xl cursor-pointer hover:-translate-y-1"
              >
                {/* Image aspect ratio container - uncropped full view */}
                <div className="relative overflow-hidden rounded-[16px] sm:rounded-[22px] aspect-[4/3] bg-[#080808] p-2 flex items-center justify-center border border-[#D7E2EA]/5">
                  <img
                    src={cert.img}
                    alt={cert.title}
                    className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 rounded-[10px]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-[#0C0C0C]/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 p-4 pointer-events-none">
                    <span className="p-3 rounded-full bg-[#D7E2EA]/15 border border-[#D7E2EA]/40 text-[#D7E2EA] transform group-hover:scale-110 transition-transform duration-300">
                      <Maximize2 className="w-5 h-5 sm:w-6 sm:h-6" />
                    </span>
                    <span className="text-[#D7E2EA] text-xs uppercase tracking-widest font-medium border border-[#D7E2EA]/40 px-4 py-1.5 rounded-full bg-[#0C0C0C]/90">
                      Fullscreen View
                    </span>
                  </div>
                </div>

                {/* Text Details */}
                <div className="mt-4 flex flex-col">
                  <div className="flex items-center justify-between">
                    <span className="text-[#D7E2EA]/50 uppercase tracking-wider text-[10px] sm:text-xs font-light">
                      {cert.issuer}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-[#D7E2EA] opacity-70" />
                  </div>
                  <h3 className="text-[#D7E2EA] font-medium uppercase text-sm sm:text-base mt-1 tracking-wide line-clamp-2 group-hover:text-white transition-colors duration-200">
                    {cert.title}
                  </h3>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeCert && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={closeFullscreen}
                data-lenis-prevent="true"
                className="fixed inset-0 h-[100dvh] z-[9999] bg-[#0C0C0C]/96 backdrop-blur-2xl flex flex-col justify-between p-3 sm:p-6 md:p-8 select-none overflow-hidden overscroll-contain"
              >
                {/* Top Bar: Title, Count & Close Button */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-7xl mx-auto flex items-center justify-between z-10 py-2.5 px-2 border-b border-[#D7E2EA]/10"
                >
                  <div className="flex flex-col">
                    <span className="text-[#D7E2EA] uppercase tracking-widest text-xs font-medium flex items-center gap-1.5 opacity-80">
                      <ShieldCheck className="w-4 h-4" /> {activeCert.issuer}
                    </span>
                    <h3 className="text-[#D7E2EA] font-bold uppercase text-sm sm:text-lg md:text-xl tracking-wide max-w-xl truncate">
                      {activeCert.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-[#D7E2EA]/50 text-xs sm:text-sm font-mono tracking-widest">
                      {String((selectedIndex ?? 0) + 1).padStart(2, '0')} / {String(CERTS.length).padStart(2, '0')}
                    </span>

                    <button
                      onClick={closeFullscreen}
                      aria-label="Close fullscreen view"
                      className="p-2.5 sm:p-3 rounded-full border border-[#D7E2EA]/20 text-[#D7E2EA] hover:bg-[#D7E2EA]/10 hover:border-[#D7E2EA]/60 transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <X className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                  </div>
                </div>

                {/* Main Stage: Image & Floating Arrows */}
                <div className="relative flex-1 w-full max-w-7xl mx-auto flex items-center justify-center my-2 overflow-hidden">
                  {/* Previous Button */}
                  <button
                    onClick={handlePrev}
                    aria-label="Previous Certificate"
                    className="absolute left-1 sm:left-4 z-20 p-2.5 sm:p-4 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C]/85 text-[#D7E2EA] hover:bg-[#D7E2EA]/15 hover:border-[#D7E2EA]/60 transition-all duration-200 active:scale-90 cursor-pointer shadow-2xl"
                  >
                    <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
                  </button>

                  {/* Certificate Image Frame */}
                  <motion.div
                    key={activeCert.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative max-h-full max-w-full flex items-center justify-center p-1.5 sm:p-3 rounded-[20px] bg-[#121212]/90 border border-[#D7E2EA]/15 shadow-2xl overflow-hidden"
                  >
                    <img
                      src={activeCert.img}
                      alt={activeCert.title}
                      className="max-h-[82vh] max-w-[92vw] sm:max-w-[86vw] md:max-w-[80vw] lg:max-w-[75vw] w-auto h-auto object-contain rounded-[10px] shadow-2xl"
                    />
                  </motion.div>

                  {/* Next Button */}
                  <button
                    onClick={handleNext}
                    aria-label="Next Certificate"
                    className="absolute right-1 sm:right-4 z-20 p-2.5 sm:p-4 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C]/85 text-[#D7E2EA] hover:bg-[#D7E2EA]/15 hover:border-[#D7E2EA]/60 transition-all duration-200 active:scale-90 cursor-pointer shadow-2xl"
                  >
                    <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
                  </button>
                </div>

                {/* Bottom Keyboard Hint Bar */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-7xl mx-auto flex items-center justify-center py-1.5 text-center"
                >
                  <div className="hidden sm:flex items-center gap-4 text-[#D7E2EA]/40 text-xs font-mono">
                    <span>Use <kbd className="px-2 py-0.5 bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 rounded text-[#D7E2EA]/70">←</kbd> <kbd className="px-2 py-0.5 bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 rounded text-[#D7E2EA]/70">→</kbd> to navigate</span>
                    <span>•</span>
                    <span>Press <kbd className="px-2 py-0.5 bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 rounded text-[#D7E2EA]/70">ESC</kbd> to exit</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
