import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface DreamSphereProps {
  className?: string;
}

export function DreamSphere({ className }: DreamSphereProps) {
  const shouldReduceMotion = useReducedMotion();

  const canAnimate = shouldReduceMotion === false;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none relative aspect-square w-full max-w-sm shrink-0 select-none',
        className,
      )}
    >
      <motion.div
        className="absolute inset-0"
        initial={{
          y: 0,
          scale: 1,
        }}
        animate={
          canAnimate
            ? {
                y: [0, -8, 0],
                scale: [1, 1.025, 1],
              }
            : {
                y: 0,
                scale: 1,
              }
        }
        transition={{
          duration: canAnimate ? 4.5 : 0,
          ease: 'easeInOut',
        }}
      >
        <div className="dream-sphere-halo absolute inset-0" />

        <div className="dream-sphere-orbit absolute inset-[6%]" />

        <div className="dream-sphere-core absolute inset-[18%]" />
      </motion.div>
    </div>
  );
}
