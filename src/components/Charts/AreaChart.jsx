/**
 * AreaChart: smooth line with a soft gradient fill.
 * Figma: chart inside "metric list item" cards in "week 1 - desktop" (417:128809) and the
 * "Focused Metrics" chart on Summary (152:56820). Mobile cards use a small gray sparkline
 * with no fill ("week 1 - mobile", 417:128921): use variant="spark".
 *
 * The line draws in (pathLength 0 -> 1) and the fill fades in; reduced motion shows it at once.
 * It's decorative for screen readers by default: the value + trend sentence next to it
 * carry the meaning. Pass `label` to expose it as an image with a description.
 *
 * Props: data [{date, value}], height (px, default 120), variant 'area' | 'spark', label
 */
import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { smoothPath } from './smoothPath';
import './Charts.css';

const W = 300; // viewBox width; the SVG stretches horizontally (non-scaling stroke keeps lines crisp)

export default function AreaChart({ data = [], height = 120, variant = 'area', label }) {
  const id = useId();
  const reduce = useReducedMotion();
  if (data.length < 2) return null;

  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.15 || max * 0.1 || 1;
  const lo = Math.max(0, min - pad);
  const hi = max + pad;
  const H = height;
  const pts = data.map((d, i) => ({
    x: (i / (data.length - 1)) * W,
    y: H - ((d.value - lo) / (hi - lo)) * (H - 6) - 3,
  }));
  const line = smoothPath(pts);
  const area = `${line}L${W},${H}L0,${H}Z`;
  const spark = variant === 'spark';

  return (
    <svg
      className={`area-chart area-chart--${variant}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      height={height}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" className="area-chart__stop-top" />
          <stop offset="100%" className="area-chart__stop-bottom" />
        </linearGradient>
      </defs>
      {!spark && (
        <motion.path
          d={area}
          fill={`url(#${id})`}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: reduce ? 0 : 0.35 }}
        />
      )}
      <motion.path
        d={line}
        className="area-chart__line"
        fill="none"
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
