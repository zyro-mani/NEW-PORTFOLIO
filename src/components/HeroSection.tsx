import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useTransform, motion, useMotionValue, useSpring } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { Magnet } from './Magnet';
import { SCENE_PARTICLES } from './sceneParticles';
import { scrollToTarget } from '../lib/scrollTo';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';
import heroBg from '../assets/hero-bg.webp';

interface HeroSectionProps {
  /**
   * Fires at loaderPhase='done' — reveals the portrait via a brief CSS opacity
   * transition (0.15s). Everything else is rendered at full opacity from mount
   * and revealed by the loader background fading away (no separate hero entrance).
   */
  animateEntrance?: boolean;
  /**
   * Fires at loaderPhase='transitioning' (FLIP start) — drives the title
   * mask-reveal so it rises through the fading loader background.
   */
  titleReveal?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  animateEntrance = true,
  titleReveal     = true,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);
  const lenis = useLenis();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '50px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springCfg = { damping: 30, stiffness: 120, mass: 0.5 };
  const springX = useSpring(mouseX, springCfg);
  const springY = useSpring(mouseY, springCfg);

  const textX       = useTransform(springX, [-0.5, 0.5], [8,  -8]);
  const textY       = useTransform(springY, [-0.5, 0.5], [8,  -8]);
  const headX       = useTransform(springX, [-0.5, 0.5], [-12, 12]);
  const headY       = useTransform(springY, [-0.5, 0.5], [-10, 10]);
  const headRotateY = useTransform(springX, [-0.5, 0.5], [-8,   8]);
  const headRotateX = useTransform(springY, [-0.5, 0.5], [6,   -6]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse' || !isDesktopPointer || prefersReducedMotion) return;
      const rX = e.clientX / window.innerWidth - 0.5;
      const rY = e.clientY / window.innerHeight - 0.5;
      mouseX.set(rX);
      mouseY.set(rY);
    },
    [isDesktopPointer, prefersReducedMotion, mouseX, mouseY]
  );

  const onPointerLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  const scrollTo = useCallback(
    (sel: string) => scrollToTarget(sel, lenis, prefersReducedMotion),
    [lenis, prefersReducedMotion]
  );

  // ─── Title mask-reveal ───────────────────────────────────────────────────────
  // overflow-hidden clips the h1.  y:'100%' = below clip (invisible). y:'0%' = natural.
  // delay:0.2s after titleReveal fires means the title starts rising 0.2s into the FLIP.
  // At t=0.9s (bg fully clear) the title is ~93% revealed — no dead gap.
  const EASE  = [0.22, 1, 0.36, 1] as const;
  const titleY = titleReveal ? '0%' : '100%';
  const titleT = prefersReducedMotion
    ? { duration: 0.2, delay: 0 }
    : { duration: 1.05, ease: EASE, delay: titleReveal ? 0.2 : 0 };
  const animateAmbient = isInView && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="top"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative h-screen supports-[height:100dvh]:h-[100dvh] min-h-[560px] w-full flex flex-col justify-between overflow-hidden bg-[#0C0C0C] select-none"
      style={{ perspective: '1000px' }}
    >
      {/* ── Atmosphere ──────────────────────────────────────────────────── */}
      <div className="absolute inset-0 z-[1] pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[800px] sm:h-[800px] rounded-full bg-[radial-gradient(circle,rgba(187,204,215,0.06)_0%,transparent_70%)] pointer-events-none" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_40%,rgba(12,12,12,0.85)_100%)] z-[2] pointer-events-none" />
      <div className="noise-layer z-[3] pointer-events-none" />

      {/* ── Particles (CSS compositor-driven, paused when offscreen) ──── */}
      {!prefersReducedMotion && (
        <div className="absolute inset-0 z-[4] pointer-events-none overflow-hidden">
          {SCENE_PARTICLES.map((p) => (
            <div
              key={p.id}
              className={`absolute rounded-full bg-[#D7E2EA] hero-particle ${
                animateAmbient ? '' : 'hero-particle-paused'
              }`}
              style={
                {
                  width: p.size,
                  height: p.size,
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  '--drift-x': `${p.driftX}px`,
                  '--travel-y': `${p.travelY}px`,
                  '--particle-duration': `${p.duration}s`,
                  '--particle-delay': `${p.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}


      {/* ── Title BACK (z-10, solid fill) — mask-reveal via titleReveal ─── */}
      {/* Positioned at top directly under the fixed floating navbar */}
      <div className="absolute left-1/2 top-[17%] sm:top-[16%] md:top-[15%] lg:top-[14%] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 w-full overflow-hidden px-4">
        <motion.div style={{ x: textX, y: textY }} className="w-full flex justify-center pointer-events-none">
          <motion.h1
            className="hero-heading font-black uppercase tracking-tight leading-none text-center whitespace-nowrap w-full text-[14vw] sm:text-[15vw] md:text-[15.5vw] lg:text-[16.5vw] select-none pointer-events-none"
            initial={{ y: '100%' }}
            animate={{ y: titleY }}
            transition={titleT}
            style={{
              willChange: 'transform',
              transform: 'translate3d(0,0,0)',
              backfaceVisibility: 'hidden',
            }}
          >
            I&apos;M MANI
          </motion.h1>
        </motion.div>
      </div>

      {/* ── Portrait anchor (z-20) ─────────────────────────────────────── */}
      {/* Centered vertically and horizontally in the hero section.       */}
      {/* Hidden during loader while FLIP is in motion. Upon landing,      */}
      {/* instantly becomes visible as loader unmounts — zero blink/lag.  */}
      <div
        data-hero-portrait-anchor=""
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center pointer-events-auto"
        style={{
          opacity: animateEntrance ? 1 : 0,
        }}
      >
        <Magnet
          padding={100}
          strength={2.2}
          activeTransition="transform 0.25s cubic-bezier(0.25, 1, 0.5, 1)"
          inactiveTransition="transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)"
        >
          <motion.div
            style={
              isDesktopPointer && !prefersReducedMotion
                ? { x: headX, y: headY, rotateX: headRotateX, rotateY: headRotateY }
                : undefined
            }
            className={`relative flex items-center justify-center cursor-pointer ${
              isDesktopPointer && !prefersReducedMotion ? 'will-change-transform' : ''
            }`}
          >
            <img
              src={heroBg}
              alt="Manikandan Portrait"
              className="w-[260px] xs:w-[300px] sm:w-[360px] md:w-[420px] lg:w-[480px] xl:w-[500px] max-w-[85vw] max-h-[50vh] sm:max-h-[56vh] md:max-h-[60vh] h-auto object-contain select-none pointer-events-none"
              style={{ filter: 'drop-shadow(0 28px 64px rgba(0,0,0,0.98))', transform: 'translateZ(0)' }}
              loading="eager"
            />
          </motion.div>
        </Magnet>
      </div>

      {/* ── Title FRONT (z-30, outline/stroke) — same mask-reveal ─────── */}
      {/* Creates 3D depth by overlapping in front of the centered portrait */}
      <div className="absolute left-1/2 top-[17%] sm:top-[16%] md:top-[15%] lg:top-[14%] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 w-full overflow-hidden px-4">
        <motion.div style={{ x: textX, y: textY }} className="w-full flex justify-center pointer-events-none">
          <motion.h1
            className="font-black uppercase tracking-tight leading-none text-center whitespace-nowrap w-full text-[14vw] sm:text-[15vw] md:text-[15.5vw] lg:text-[16.5vw] select-none pointer-events-none"
            style={{
              color: 'transparent',
              WebkitTextStroke: '1.5px rgba(215, 226, 234, 0.75)',
              textStroke: '1.5px rgba(215, 226, 234, 0.75)',
              willChange: 'transform',
              transform: 'translate3d(0,0,0)',
              backfaceVisibility: 'hidden',
            } as React.CSSProperties}
            initial={{ y: '100%' }}
            animate={{ y: titleY }}
            transition={titleT}
          >
            I&apos;M MANI
          </motion.h1>
        </motion.div>
      </div>

      {/* ── Bottom bar — no entrance animation ──────────────────────────── */}
      {/* Positioned at bottom with dedicated z-index and padding to avoid   */}
      {/* overlapping with the navbar or centered portrait.                 */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-end pb-6 sm:pb-8 md:pb-10 px-5 sm:px-8 md:px-12 z-40 gap-4 sm:gap-6 md:gap-0 mt-auto pointer-events-none">
        {/* Left: Creative Developer info capsule */}
        <div className="flex flex-col gap-1 sm:gap-1.5 max-w-[280px] sm:max-w-[340px] md:max-w-[380px] text-left pointer-events-auto">
          <h3 className="text-[#D7E2EA] font-bold uppercase tracking-wider text-xs sm:text-sm flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] inline-block animate-pulse" />
            Creative Developer
          </h3>
          <p className="text-[#D7E2EA]/75 font-light tracking-wide leading-relaxed text-[11px] sm:text-xs md:text-sm">
            Building immersive digital experiences through modern web technologies, thoughtful UX, and clean design.
          </p>
        </div>

        {/* Right: CTAs */}
        <div className="flex flex-row gap-2.5 sm:gap-4 w-full sm:w-auto items-center pointer-events-auto">
          <button
            onClick={() => scrollTo('#projects')}
            style={{
              background:   'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
              boxShadow:    '0px 4px 18px rgba(181, 1, 167, 0.35), inset 2px 2px 10px rgba(255, 255, 255, 0.2)',
              outline:      '2px solid #FFFFFF',
              outlineOffset:'-3px',
            }}
            className="flex-1 sm:flex-none rounded-full text-white font-medium uppercase tracking-widest px-3 sm:px-9 py-3 sm:py-3.5 text-xs sm:text-sm transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer text-center min-h-[44px] flex items-center justify-center shadow-lg whitespace-nowrap"
          >
            View Projects
          </button>
          <button
            onClick={() => scrollTo('#contact')}
            className="flex-1 sm:flex-none rounded-full bg-[#0C0C0C]/60 backdrop-blur-md border border-[#D7E2EA]/25 hover:border-[#D7E2EA]/70 text-[#D7E2EA] font-medium uppercase tracking-widest px-3 sm:px-9 py-3 sm:py-3.5 text-xs sm:text-sm hover:bg-[#D7E2EA]/10 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer text-center min-h-[44px] flex items-center justify-center shadow-md whitespace-nowrap"
          >
            Contact Me
          </button>
        </div>
      </div>

      {/* ── Scroll indicator — no entrance animation ─────────────────────── */}
      <div className="hidden xs:block absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
        <motion.button
          onClick={() => scrollTo('#about')}
          aria-label="Scroll Down"
          className="flex flex-col items-center gap-1 cursor-pointer group"
          animate={animateAmbient ? { y: [0, 6, 0] } : { y: 0 }}
          transition={animateAmbient ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : undefined}
        >
          <span className="text-[#D7E2EA]/40 group-hover:text-[#D7E2EA]/85 text-[10px] uppercase tracking-widest font-light transition-colors duration-200">Scroll</span>
          <span className="text-[#D7E2EA]/40 group-hover:text-[#D7E2EA]/85 text-xs transition-colors duration-200">↓</span>
        </motion.button>
      </div>
    </section>
  );
};
