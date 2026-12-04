import React from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  as?: string;
  className?: string;
  /**
   * Controlled animation gate.
   * - `undefined` (default): uses whileInView (backward compatible for scroll sections).
   * - `false`: holds the element at its initial hidden state.
   * - `true`: triggers the entrance animation with the configured delay/duration.
   */
  ready?: boolean;
}

// Cache motion components by tag to avoid creating new component types on every render
const motionComponentCache = new Map<string, any>();

function getMotionComponent(as: string) {
  if (!motionComponentCache.has(as)) {
    motionComponentCache.set(as, motion.create(as as any));
  }
  return motionComponentCache.get(as);
}

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  as = 'div',
  className = '',
  ready,
}) => {
  const MotionComponent = getMotionComponent(as);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const easing: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
  const clampMobileOffset = (val: number) => Math.max(-16, Math.min(16, val));
  const initialX = prefersReducedMotion ? 0 : isDesktopPointer ? x : clampMobileOffset(x);
  const initialY = prefersReducedMotion ? 0 : isDesktopPointer ? y : clampMobileOffset(y);
  const effectiveDuration = prefersReducedMotion
    ? 0.15
    : isDesktopPointer
      ? duration
      : Math.min(duration, 0.45);
  const effectiveDelay = prefersReducedMotion
    ? 0
    : isDesktopPointer
      ? delay
      : Math.min(delay, 0.1);

  // Controlled mode — animate when `ready` transitions to true
  if (ready !== undefined) {
    return (
      <MotionComponent
        initial={{ opacity: 0, x: initialX, y: initialY }}
        animate={ready ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: initialX, y: initialY }}
        transition={{ delay: effectiveDelay, duration: effectiveDuration, ease: easing }}
        className={className}
      >
        {children}
      </MotionComponent>
    );
  }

  // Default mode — viewport-triggered (backward compatible)
  return (
    <MotionComponent
      initial={{ opacity: 0, x: initialX, y: initialY }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ delay: effectiveDelay, duration: effectiveDuration, ease: easing }}
      className={className}
    >
      {children}
    </MotionComponent>
  );
};
