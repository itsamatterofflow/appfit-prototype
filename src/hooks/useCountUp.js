/**
 * Count a number up from 0 when it first appears (dashboards in 1 week / 1 year states).
 * Returns the current animated value. Reduced motion: returns the final value at once.
 */
import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

export function useCountUp(target, { duration = 0.8 } = {}) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce || target == null ? target : 0);

  useEffect(() => {
    if (reduce || target == null) return undefined;
    const controls = animate(0, target, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setValue });
    return () => controls.stop();
  }, [target, duration, reduce]);

  return reduce || target == null ? target : value;
}
