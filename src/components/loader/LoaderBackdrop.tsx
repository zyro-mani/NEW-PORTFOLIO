import { motion } from 'framer-motion';

import { SCENE_PARTICLES } from '../sceneParticles';

interface LoaderBackdropProps {
  revealActive: boolean;
}

export const LoaderBackdrop = ({ revealActive }: LoaderBackdropProps) => (
  <>
    <div className="absolute inset-0 bg-[#0C0C0C] pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(215,226,234,0.08)_0%,rgba(12,12,12,0)_52%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_38%,rgba(12,12,12,0.88)_100%)]" />
      <div className="loader-grain" />
    </div>

    <motion.div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      animate={
        revealActive
          ? { opacity: 0.3, scale: 1.06 }
          : { opacity: 0.75, scale: 1 }
      }
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute inset-x-0 top-[-12%] h-[65%] bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.05),transparent_62%)] blur-3xl" />
    </motion.div>

    <div className="absolute inset-0 z-[3] pointer-events-none overflow-hidden">
      {SCENE_PARTICLES.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-[#D7E2EA]"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          animate={{
            x: [0, particle.driftX],
            y: [0, particle.travelY],
            opacity: [0, particle.opacityPeak, particle.opacityPeak * 0.9, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: 'linear',
            delay: particle.delay,
          }}
        />
      ))}
    </div>
  </>
);
