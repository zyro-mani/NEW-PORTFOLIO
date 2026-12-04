import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';

const Spline = lazy(() => import('@splinetool/react-spline'));

export const SPLINE_SCENE_URL =
  'https://prod.spline.design/l2iABQg5hubaeSIm/scene.splinecode';

interface SplineBackgroundProps {
  ready?: boolean;
}

export const SplineBackground: React.FC<SplineBackgroundProps> = ({ ready = true }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px' }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [ready]);

  if (!ready || !inView) {
    return (
      <div
        ref={containerRef}
        className="absolute inset-0 z-0 h-full w-full overflow-hidden select-none bg-[#0C0C0C] pointer-events-auto"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0 h-full w-full overflow-hidden select-none bg-[#0C0C0C] pointer-events-auto"
      style={{
        opacity: isLoaded || hasError ? 1 : 0,
        transition: 'opacity 600ms ease',
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(215,226,234,0.10),transparent_58%)] pointer-events-none" />
      <Suspense fallback={null}>
        <Spline
          scene={SPLINE_SCENE_URL}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className="w-full h-full pointer-events-auto spline-canvas"
          style={{ width: '100%', height: '100%', pointerEvents: 'auto' }}
        />
      </Suspense>
    </div>
  );
};