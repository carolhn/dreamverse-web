import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface AuroraBackgroundProps {
  className?: string;
}

export function AuroraBackground({ className }: AuroraBackgroundProps) {
  const shouldReduceMotion = useReducedMotion();

  const canAnimate = shouldReduceMotion === false;

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <motion.div
        className="aurora-glow absolute -inset-[12%]"
        initial={{
          x: 0,
          y: 0,
          scale: 1,
        }}
        animate={
          canAnimate
            ? {
                x: [0, 12, 0],
                y: [0, -10, 0],
                scale: [1, 1.025, 1],
              }
            : {
                x: 0,
                y: 0,
                scale: 1,
              }
        }
        transition={{
          duration: canAnimate ? 4.5 : 0,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}
