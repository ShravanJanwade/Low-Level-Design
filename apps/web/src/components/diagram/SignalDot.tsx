import { motion } from 'motion/react';
import { useReducedMotion } from '@/lib/hooks';
import { travelKeyframes, type Pt } from './geometry';
import { SIGNAL } from './BlueprintPanel';

/**
 * The signal-yellow dot that carries a method call, event or request along a path. With reduced
 * motion it simply sits at the end of the path.
 */
export function SignalDot({ points, duration = 0.9, delay = 0, r = 5, loop = false }: { points: Pt[]; duration?: number; delay?: number; r?: number; loop?: boolean }) {
  const reduced = useReducedMotion();
  const last = points[points.length - 1];
  if (!last) return null;
  if (reduced || points.length < 2) {
    return <circle cx={last.x} cy={last.y} r={r} fill={SIGNAL} />;
  }
  const { xs, ys, times } = travelKeyframes(points);
  return (
    <motion.circle
      r={r}
      fill={SIGNAL}
      initial={{ cx: xs[0], cy: ys[0] }}
      animate={{ cx: xs, cy: ys }}
      transition={{ duration, delay, times, ease: 'easeInOut', repeat: loop ? Infinity : 0, repeatDelay: 0.6 }}
    />
  );
}
