/**
 * Shared motion presets so every screen animates the same way.
 * The Figma file has no Smart Animate timings, so these follow the brief:
 * 150-300ms for small interactions, 300-500ms for pages, always ease-out,
 * and only transform/opacity are animated.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1];

/** Staggered list: parent + item variants. */
export const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
};
export const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
};

/** Content replacing a skeleton. */
export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.3, ease: EASE_OUT } },
};
