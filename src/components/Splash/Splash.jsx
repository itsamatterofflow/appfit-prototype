/**
 * Splash: branded loading screen on app start.
 * The file has no splash frame, so this uses the navigation surface (inverse-surface) and
 * the appfit-logo: the mark scales/fades in, then the wordmark slides in beside it.
 *
 * It sits *over* the app while the first load runs and then fades away, so the app is
 * already rendered underneath (no extra wait once it's gone). Reduced motion: plain fade.
 *
 * Props: visible (boolean)
 */
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import logomark from '../../assets/brand/logomark.svg';
import wordmark from '../../assets/brand/wordmark.svg';
import './Splash.css';

export default function Splash({ visible }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="splash"
          role="status"
          aria-label="Loading AppFit"
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
        >
          <div className="splash__logo">
            <motion.img
              src={logomark}
              width="38.8451"
              height="32"
              alt=""
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.img
              src={wordmark}
              width="86.3515"
              height="32"
              alt=""
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <motion.span
            className="splash__bar"
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
