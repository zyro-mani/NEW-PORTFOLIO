import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';

interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  className?: string;
}

export const Magnet: React.FC<MagnetProps> = ({
  children,
  padding = 150,
  strength = 3,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();
  const enabled = isDesktopPointer && !prefersReducedMotion;

  useEffect(() => {
    const el = elementRef.current;
    if (!el || !enabled) {
      if (el) {
        el.style.transform = '';
        el.style.transition = '';
      }
      return;
    }

    let rafId = 0;
    let isHovered = false;
    let isVisible = true;
    let latestX = 0;
    let latestY = 0;

    const resetTransform = () => {
      if (!isHovered) return;
      isHovered = false;
      el.style.transition = inactiveTransition;
      el.style.transform = 'translate3d(0px, 0px, 0)';
    };

    const update = () => {
      rafId = 0;
      if (!isVisible) {
        resetTransform();
        return;
      }

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distanceX = latestX - centerX;
      const distanceY = latestY - centerY;

      let distToEdgeX = 0;
      if (latestX < rect.left) {
        distToEdgeX = rect.left - latestX;
      } else if (latestX > rect.right) {
        distToEdgeX = latestX - rect.right;
      }

      let distToEdgeY = 0;
      if (latestY < rect.top) {
        distToEdgeY = rect.top - latestY;
      } else if (latestY > rect.bottom) {
        distToEdgeY = latestY - rect.bottom;
      }

      const distanceToEdgeSq = distToEdgeX * distToEdgeX + distToEdgeY * distToEdgeY;

      if (distanceToEdgeSq < padding * padding) {
        isHovered = true;
        const targetX = distanceX / strength;
        const targetY = distanceY / strength;
        el.style.transition = activeTransition;
        el.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      } else {
        resetTransform();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisible) return;
      latestX = e.clientX;
      latestY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (!isVisible) {
          resetTransform();
        }
      },
      { rootMargin: `${padding}px` }
    );
    observer.observe(el);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
      el.style.transform = '';
      el.style.transition = '';
    };
  }, [enabled, padding, strength, activeTransition, inactiveTransition]);

  return (
    <div
      ref={elementRef}
      style={enabled ? { willChange: 'transform' } : undefined}
      className={className}
    >
      {children}
    </div>
  );
};
