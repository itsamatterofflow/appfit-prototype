/**
 * PageTransition: animates each new route in. Enter-only, so it never delays input.
 *
 * Direction rules (from the brief):
 * - going deeper (more path segments, e.g. /metrics -> /metrics/new-installs): slide in from the right
 * - browser/app back (history POP) or going shallower: slide in from the left
 * - same depth (switching tabs, e.g. /metrics -> /summary): cross-fade
 * Reduced motion: always a short fade.
 */
import { useState } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';

const depth = (p) => p.split('/').filter(Boolean).length;

export default function PageTransition({ children, className = '' }) {
  const location = useLocation();
  const navType = useNavigationType();
  const reduce = useReducedMotion();
  // Remember the previous path ("adjusting state while rendering" pattern from the React docs).
  const [paths, setPaths] = useState({ current: location.pathname, previous: location.pathname });
  if (paths.current !== location.pathname) {
    setPaths({ current: location.pathname, previous: paths.current });
  }

  let kind = 'fade';
  const d = depth(location.pathname) - depth(paths.previous);
  if (paths.previous !== location.pathname) {
    if (navType === 'POP' || d < 0) kind = 'back';
    else if (d > 0) kind = 'forward';
  }

  const x = reduce ? 0 : kind === 'forward' ? 32 : kind === 'back' ? -32 : 0;

  return (
    <motion.div
      key={location.pathname}
      className={className}
      initial={{ opacity: 0, x }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: kind === 'fade' || reduce ? 0.25 : 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
