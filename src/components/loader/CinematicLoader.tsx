import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

import {
  LoaderSignatureStage,
} from './LoaderSignatureStage';

interface CinematicLoaderProps {
  onComplete: () => void;
}

const REVEAL_TRANSITION = {
  duration: 0.78,
  ease: [0.22, 1, 0.36, 1] as const,
};
const SIGNATURE_PAUSE_MS = 400;

export const CinematicLoader = ({ onComplete }: CinematicLoaderProps) => {
  const [revealActive, setRevealActive] = useState(false);
  const revealTimeoutRef = useRef<number | null>(null);

  const handleSequenceComplete = () => {
    revealTimeoutRef.current = window.setTimeout(() => {
      setRevealActive(true);
    }, SIGNATURE_PAUSE_MS);
  };

  useEffect(() => {
    return () => {
      if (revealTimeoutRef.current !== null) {
        window.clearTimeout(revealTimeoutRef.current);
      }
    };
  }, []);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-50 overflow-hidden bg-black"
      initial={false}
      animate={revealActive ? { y: '-100%' } : { y: '0%' }}
      transition={REVEAL_TRANSITION}
      onAnimationComplete={() => {
        if (revealActive) {
          onComplete();
        }
      }}
      style={{ willChange: 'transform' }}
    >
      <div className="relative flex h-full items-center justify-center">
        <LoaderSignatureStage
          onSequenceComplete={handleSequenceComplete}
          revealActive={revealActive}
        />
      </div>
    </motion.div>
  );
};