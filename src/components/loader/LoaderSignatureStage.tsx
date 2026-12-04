import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';

import {
  ManiSignature,
  PEN_STROKE_ITEMS,
  type PenStrokeItem,
} from '../ManiSignature';

export const SIGNATURE_DRAW_DELAY = 0.3;

interface LoaderSignatureStageProps {
  onSequenceComplete?: () => void;
  revealActive: boolean;
}

export const LoaderSignatureStage = ({
  onSequenceComplete,
  revealActive,
}: LoaderSignatureStageProps) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;

    // Reset initial states for all pen stroke paths using strokeDasharray/strokeDashoffset
    PEN_STROKE_ITEMS.forEach((item: PenStrokeItem) => {
      const path = svg.querySelector<SVGPathElement>(`#${item.id}`);
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: len + 2,
          strokeDashoffset: len + 2,
        });
      }
    });

    const tl = gsap.timeline({
      delay: SIGNATURE_DRAW_DELAY,
    });

    // Animate each stroke in exact handwriting sequence:
    // 1. M (left line down) -> M (slant up) -> M (slant down) -> M (right stem up & down)
    // 2. a (loop & stem)
    // 3. n (1st hump & 2nd hump)
    // 4. i (stem) & dot over i
    // 5. k (tall loop & leg)
    // 6. a (loop & stem)
    // 7. n (1st hump & 2nd hump)
    // 8. d (loop & tall ascender)
    // 9. a (loop & stem)
    // 10. n (1st hump & 2nd hump & flourish tail)
    PEN_STROKE_ITEMS.forEach((item: PenStrokeItem, index: number) => {
      const path = svg.querySelector<SVGPathElement>(`#${item.id}`);
      if (!path) return;

      if (item.isDot) {
        tl.to(
          path,
          {
            strokeDashoffset: 0,
            duration: item.dur,
            ease: item.ease,
          },
          '>-0.05'
        );
      } else {
        tl.to(
          path,
          {
            strokeDashoffset: 0,
            duration: item.dur,
            ease: item.ease,
          },
          index === 0 ? undefined : '>-0.02'
        );
      }
    });

    // Subtle celebration glow when complete
    if (containerRef.current) {
      tl.to(
        containerRef.current,
        {
          filter: 'drop-shadow(0 0 20px rgba(215, 226, 234, 0.4))',
          duration: 0.35,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut',
        },
        '>+0.05'
      );
    }

    tl.eventCallback('onComplete', () => {
      onSequenceComplete?.();
    });

    timelineRef.current = tl;

    return () => {
      timelineRef.current?.kill();
    };
  }, [onSequenceComplete]);

  return (
    <div className="relative z-20 flex items-center justify-center px-6">
      <motion.div
        ref={containerRef}
        className="relative w-[min(90vw,860px)] overflow-visible will-change-transform"
        animate={revealActive ? { scale: 1.04, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.42, ease: [0.4, 0, 0.2, 1] }}
        style={{ willChange: 'transform, opacity' }}
      >
        <ManiSignature
          ref={svgRef}
          className="h-auto w-full overflow-visible"
        />
      </motion.div>
    </div>
  );
};