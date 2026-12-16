/**
 * Banner: inline status message.
 * Figma: "error message" (371:27486) and "success message" (445:32504), light and dark.
 *
 * Errors use role="alert" (announced immediately); success uses role="status" (polite).
 *
 * Props: tone 'error' | 'success' | 'info', children, icon (optional Figma icon name), compact
 */
import { motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import './Banner.css';

const ICONS = { error: 'triangle-exclamation', success: 'circle-check', info: 'circle-info' };

export default function Banner({
  tone = 'error',
  children,
  icon,
  compact = false,
  className = '',
}) {
  const reduce = useReducedMotion();
  const showIcon = icon ?? (compact ? ICONS[tone] : null);
  return (
    <motion.div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`banner banner--${tone} ${compact ? 'banner--compact' : ''} ${className}`}
      initial={reduce ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {showIcon && <Icon name={showIcon} size={compact ? 12 : 16} />}
      <span>{children}</span>
    </motion.div>
  );
}
