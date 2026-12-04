/**
 * PortfolioLoader — Stage 2: FLIP transition into HeroSection
 *
 * Loader composition (during loading):
 *   - Dark fullscreen background with grain + vignette
 *   - Centered portrait (lg:560px — slightly larger than hero for satisfying FLIP scale-down)
 *   - Cycling greeting word — LEFT and RIGHT flanking the portrait (top-1/2)
 *   - Large typographic percentage counter — top-right corner
 *   - "Hi, i'm MANI" — rises from bottom edge, upper half visible, clipped by overflow-hidden
 *
 * Transition sequence (at 100%):
 *   t=0s:    Background starts fading (0.9s); FLIP starts (0.9s); reel exits upward; title exits upward
 *   t=0.9s:  FLIP complete at hero position;
 *             Loader portrait crossfades to opacity:0 (0.12s)
 *             Hero portrait simultaneously becomes visible (opacity:"1" restored)
 *   t=1.02s: Loader portrait fully transparent → safe to unmount
 *             heroAnchor inline styles cleared → onComplete() → setLoaderPhase('done')
 *   t=1.02s+: HeroSection animateEntrance=true fires; hero content FadeIn sequences begin
 *
 * The hero content (titles, navbar, CTA) stays fully hidden until AFTER the loader unmounts,
 * preventing the "double blink" caused by hero content bleeding through the fading background.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useAnimationControls } from "framer-motion";

import heroBg from "../assets/hero-bg.webp";
import { LanguageReel } from "./LanguageReel";

export interface PortfolioLoaderProps {
  onTransitionStart?: () => void;
  /** Fires when the FLIP portrait lands at the hero position (before crossfade).
   *  Use this to set animateEntrance=true so the hero portrait fades in
   *  simultaneously with the loader portrait crossfading out. */
  onFlipComplete?: () => void;
  onComplete?: () => void;
}

// ─── Timing constants ────────────────────────────────────────────────────────
const LANGUAGES = ["HELLO", "HOLA", "BONJOUR", "HALLO", "CIAO", "NAMASTE"];
const REEL_INTERVAL_MS   = 620;
const TOTAL_DURATION_MS  = REEL_INTERVAL_MS * LANGUAGES.length; // ~3720 ms
const COMPLETION_HOLD_MS = 250;
const FLIP_DURATION_S    = 0.9;
const REEL_EXIT_S        = 0.38;

const EASE_OUT  = [0.22, 1, 0.36, 1] as const;
const EASE_IN   = [0.4, 0, 1, 1]     as const;

// ─────────────────────────────────────────────────────────────────────────────

function PercentageDisplay({
  isTransitioning,
  totalDurationMs,
  shouldReduceMotion,
}: {
  isTransitioning: boolean;
  totalDurationMs: number;
  shouldReduceMotion: boolean | null;
}) {
  const [percentage, setPercentage] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef       = useRef<number | null>(null);

  useEffect(() => {
    const totalMs = shouldReduceMotion ? totalDurationMs * 0.4 : totalDurationMs;
    const tick = (now: number) => {
      if (startTimeRef.current === null) startTimeRef.current = now;
      const raw   = Math.min((now - startTimeRef.current) / totalMs, 1);
      const eased = 1 - (1 - raw) ** 2; // ease-out quad
      setPercentage(Math.min(Math.round(eased * 100), 100));
      if (raw < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [shouldReduceMotion, totalDurationMs]);

  return (
    <motion.div
      className="absolute top-4 right-4 sm:top-6 sm:right-6 md:top-8 md:right-10 pointer-events-none leading-none"
      initial={{ opacity: 0 }}
      animate={isTransitioning ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
      transition={isTransitioning
        ? { duration: REEL_EXIT_S, ease: EASE_IN }
        : { duration: 0.7, ease: EASE_OUT, delay: 0.2 }
      }
      style={{ willChange: "transform, opacity" }}
    >
      <span
        className="font-black tabular-nums leading-none text-[#D7E2EA] select-none"
        style={{
          fontSize: "clamp(5rem, 10vw, 12rem)",
          opacity: 0.82,
          letterSpacing: "-0.04em",
        }}
      >
        {String(percentage).padStart(2, "0")}
      </span>
    </motion.div>
  );
}

export function PortfolioLoader({ onTransitionStart, onFlipComplete, onComplete }: PortfolioLoaderProps) {
  const [isTransitioning, setTransition] = useState(false);

  const onTransitionStartRef = useRef(onTransitionStart);
  const onFlipCompleteRef    = useRef(onFlipComplete);
  const onCompleteRef        = useRef(onComplete);
  const holdTimerRef         = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flipTimerRef         = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef         = useRef(true);
  const loaderPortraitRef    = useRef<HTMLDivElement>(null);

  const portraitControls   = useAnimationControls();
  const shouldReduceMotion = useReducedMotion();

  onTransitionStartRef.current = onTransitionStart;
  onFlipCompleteRef.current    = onFlipComplete;
  onCompleteRef.current        = onComplete;

  // ── Mount: fade portrait in ───────────────────────────────────────────────────
  useEffect(() => {
    if (shouldReduceMotion) {
      portraitControls.start({ opacity: 1, transition: { duration: 0.2 } });
    } else {
      portraitControls.start({
        opacity: 1, y: 0, scale: 1,
        transition: { duration: 0.85, ease: EASE_OUT, delay: 0.15 },
      });
    }
  }, [shouldReduceMotion, portraitControls]);

  // ── FLIP transition ───────────────────────────────────────────────────────────
  const startHeroTransition = useCallback(() => {
    setTransition(true);
    onTransitionStartRef.current?.();

    if (shouldReduceMotion) {
      flipTimerRef.current = window.setTimeout(() => onCompleteRef.current?.(), 300);
      return;
    }

    const loaderEl   = loaderPortraitRef.current;
    const heroAnchor = document.querySelector<HTMLElement>("[data-hero-portrait-anchor]");

    if (!loaderEl || !heroAnchor) { onCompleteRef.current?.(); return; }

    const lr = loaderEl.getBoundingClientRect();
    const hr = heroAnchor.getBoundingClientRect();

    const dx    = (hr.left + hr.width  / 2) - (lr.left + lr.width  / 2);
    const dy    = (hr.top  + hr.height / 2) - (lr.top  + lr.height / 2);
    const scale = lr.width > 0 ? hr.width / lr.width : 1;

    portraitControls.start({
      x: dx, y: dy, scale,
      transition: { duration: FLIP_DURATION_S, ease: EASE_OUT },
    }).then(() => {
      if (!isMountedRef.current) return;
      // FLIP portrait has reached the exact hero anchor position.
      // Instant handoff: enable hero portrait, then unmount loader on next frame.
      onFlipCompleteRef.current?.();
      onCompleteRef.current?.();
    });
  }, [shouldReduceMotion, portraitControls]);

  // ── Reel complete ────────────────────────────────────────────────────────────
  const handleReelComplete = useCallback(() => {
    holdTimerRef.current = window.setTimeout(
      startHeroTransition,
      shouldReduceMotion ? 80 : COMPLETION_HOLD_MS
    );
  }, [shouldReduceMotion, startHeroTransition]);

  // ── Cleanup ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (holdTimerRef.current !== null) clearTimeout(holdTimerRef.current);
      if (flipTimerRef.current !== null) clearTimeout(flipTimerRef.current);
    };
  }, []);

  // Shared exit props for greeting words
  const greetingExit = {
    animate: isTransitioning ? { opacity: 0, y: -18 } as const : { opacity: 1, y: 0 } as const,
    transition: { duration: REEL_EXIT_S, ease: EASE_IN },
    style: { willChange: "transform, opacity" as const },
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >

      {/* ── 1. Background ─────────────────────────────────────────────────────── */}
      <motion.div
        className="absolute inset-0 bg-[#0C0C0C] pointer-events-none"
        initial={{ opacity: 1 }}
        animate={{ opacity: isTransitioning ? 0 : 1 }}
        transition={{ duration: FLIP_DURATION_S, ease: EASE_OUT }}
        style={{ willChange: "opacity" }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[900px] sm:h-[900px] rounded-full bg-[radial-gradient(circle,rgba(187,204,215,0.07)_0%,transparent_65%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_38%,rgba(12,12,12,0.90)_100%)] pointer-events-none" />
        <div className="noise-layer pointer-events-none" />
      </motion.div>

      {/* ── 2. Percentage — large typographic, top-right ──────────────────────── */}
      <PercentageDisplay
        isTransitioning={isTransitioning}
        totalDurationMs={TOTAL_DURATION_MS}
        shouldReduceMotion={shouldReduceMotion}
      />

      {/* ── 3. Portrait — absolutely centered ────────────────────────────────── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          ref={loaderPortraitRef}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
          animate={portraitControls}
          style={{
            willChange: "transform",
            transform: "translate3d(0,0,0)",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <img
            src={heroBg}
            alt="Manikandan Portrait"
            className="w-[300px] sm:w-[390px] md:w-[470px] lg:w-[560px] max-w-[88vw] h-auto object-contain pointer-events-none"
            style={{
              filter: "drop-shadow(0 24px 56px rgba(0,0,0,0.95))",
              transform: "translateZ(0)",
            }}
            loading="eager"
            draggable={false}
          />
        </motion.div>
      </div>

      {/* ── 4. Greeting reel — LEFT of portrait ───────────────────────────────── */}
      <motion.div
        className="absolute left-[4vw] sm:left-[6vw] top-1/2 -translate-y-1/2"
        {...greetingExit}
      >
        <motion.div
          className="font-black uppercase tracking-[0.2em] text-[#D7E2EA]"
          style={{ fontSize: "clamp(0.8rem, 1.6vw, 1.3rem)" }}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.3 }}
        >
          <LanguageReel
            languages={LANGUAGES}
            interval={REEL_INTERVAL_MS}
            onComplete={handleReelComplete}
          />
        </motion.div>
      </motion.div>

      {/* ── 5. Greeting reel — RIGHT of portrait (mirror) ─────────────────────── */}
      <motion.div
        className="absolute right-[4vw] sm:right-[6vw] top-1/2 -translate-y-1/2"
        {...greetingExit}
      >
        <motion.div
          className="font-black uppercase tracking-[0.2em] text-[#D7E2EA]"
          style={{ fontSize: "clamp(0.8rem, 1.6vw, 1.3rem)" }}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.3 }}
        >
          <LanguageReel languages={LANGUAGES} interval={REEL_INTERVAL_MS} />
        </motion.div>
      </motion.div>

      {/* ── 6. "Hi, i'm MANI" — rises from bottom edge ────────────────────────── */}
      {/*                                                                           */}
      {/* Container: overflow-hidden anchored to bottom-0.                          */}
      {/* The motion.h1 animates y relative to its own height:                      */}
      {/*   y:'100%'  → fully below the container clip → invisible                  */}
      {/*   y:'50%'   → upper half above clip line → visible (loading state)       */}
      {/*   y:'-120%' → fully above the container clip → invisible (exit state)    */}
      {/*                                                                           */}
      {/* No opacity is involved at any point — the reveal/exit is purely spatial. */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden pointer-events-none">
        <motion.h1
          className="hero-heading font-black uppercase tracking-tight leading-none text-center whitespace-nowrap w-full text-[14vw] sm:text-[15vw] md:text-[16vw] lg:text-[17.5vw] select-none"
          initial={{ y: "100%" }}
          animate={isTransitioning ? { y: "-120%" } : { y: "50%" }}
          transition={isTransitioning
            ? { duration: FLIP_DURATION_S, ease: EASE_OUT }
            : { duration: 1.05, ease: EASE_OUT, delay: 0.65 }
          }
          style={{
            willChange: "transform",
            transform: "translate3d(0,0,0)",
            backfaceVisibility: "hidden",
          }}
        >
          I&apos;M MANI
        </motion.h1>
      </div>

    </div>
  );
}
