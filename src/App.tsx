import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { MotionConfig } from 'framer-motion';
import { HeroSection } from './components/HeroSection';
import { PortfolioLoader } from './components/PortfolioLoader';
import { Navbar } from './components/Navbar';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from './hooks/useIsDesktopPointer';

const MarqueeSection = lazy(() => import('./components/MarqueeSection').then((mod) => ({ default: mod.MarqueeSection })));
const AboutSection = lazy(() => import('./components/AboutSection').then((mod) => ({ default: mod.AboutSection })));
const SkillsSection = lazy(() => import('./components/ServicesSection').then((mod) => ({ default: mod.SkillsSection })));
const CertsSection = lazy(() => import('./components/CertsSection').then((mod) => ({ default: mod.CertsSection })));
const ProjectsSection = lazy(() => import('./components/ProjectsSection').then((mod) => ({ default: mod.ProjectsSection })));
const FooterSection = lazy(() => import('./components/FooterSection').then((mod) => ({ default: mod.FooterSection })));

function LenisController({ locked }: { locked: boolean }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (locked) {
      lenis.stop();
    } else {
      lenis.start();
      lenis.resize();
    }
  }, [lenis, locked]);

  return null;
}

function App() {
  // 'loading'      — loader running, everything hidden
  // 'transitioning' — FLIP + bg fade in progress; titleReveal=true
  // 'flipped'       — FLIP landed; animateEntrance=true (portrait/nav fade in DURING crossfade)
  // 'done'          — loader fully unmounted; hero fully interactive
  const [loaderPhase, setLoaderPhase] = useState<'loading' | 'transitioning' | 'flipped' | 'done'>('loading');
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const enableLenis = isDesktopPointer && !prefersReducedMotion;

  const lenisOptions = useMemo(
    () => ({
      duration: 0.85,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      infinite: false,
    }),
    []
  );

  const handleTransitionStart = useCallback(() => setLoaderPhase('transitioning'), []);
  const handleFlipComplete = useCallback(() => setLoaderPhase('flipped'), []);
  const handleComplete = useCallback(() => setLoaderPhase('done'), []);

  const content = (
    <div
      className={`bg-[#0C0C0C] text-[#D7E2EA] font-sans overflow-x-clip min-h-screen ${
        loaderPhase !== 'done' ? 'h-[100dvh] overflow-hidden pointer-events-none' : ''
      }`}
    >
      {enableLenis && <LenisController locked={loaderPhase !== 'done'} />}

      {/* Loader — unmounts at 'done'. onFlipComplete fires when FLIP lands (t=0.9s),
           setting animateEntrance=true so the portrait CSS transition runs in parallel
           with the loader portrait crossfade — both happen simultaneously, no blink. */}
      {loaderPhase !== 'done' && (
        <PortfolioLoader
          onTransitionStart={handleTransitionStart}
          onFlipComplete={handleFlipComplete}
          onComplete={handleComplete}
        />
      )}

      {/* Global Fixed Floating Navigation (z-50, mobile drawer z-[100]) */}
      <Navbar ready={loaderPhase !== 'loading'} />

      <main className="relative z-10 bg-[#0C0C0C]">
        {/* titleReveal='transitioning': title rises through fading bg (clip-safe, not opacity)
             animateEntrance='flipped':  portrait + navbar appear AT FLIP LANDING,
             in sync with the loader portrait crossfade — already at opacity:1 when loader unmounts */}
        <HeroSection
          titleReveal={loaderPhase !== 'loading'}
          animateEntrance={loaderPhase === 'flipped' || loaderPhase === 'done'}
        />

        <Suspense fallback={<div className="h-[100vh]" aria-hidden="true" />}>
          {/* Marquee */}
          <MarqueeSection />

          {/* About */}
          <AboutSection />

          {/* Skills */}
          <SkillsSection />

          {/* Certifications */}
          <CertsSection />

          {/* Projects */}
          <ProjectsSection />
        </Suspense>
      </main>

      {/* Pinned / Sticky Reveal Footer Container (Only reveals at the bottom as Projects lifts away) */}

      <div
        id="contact"
        className="relative w-full h-[560px] sm:h-[680px] md:h-[720px] z-0"
        style={{ clipPath: 'polygon(0% 0, 100% 0%, 100% 100%, 0% 100%)' }}
      >
        <div className="fixed bottom-0 left-0 w-full h-[560px] sm:h-[680px] md:h-[720px] z-0 flex flex-col justify-end">
          <Suspense fallback={null}>
            <FooterSection />
          </Suspense>
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {enableLenis ? (
        <ReactLenis root options={lenisOptions}>
          {content}
        </ReactLenis>
      ) : (
        content
      )}
    </MotionConfig>
  );
}

export default App;
