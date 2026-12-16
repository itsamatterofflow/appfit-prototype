/**
 * Skeleton: shimmer placeholders shaped like the content they replace.
 * Figma: "loading section" (417:74022) and "page loading" (417:78508) in Metric List.
 *
 * Primitives:
 * - <Skeleton w h radius /> block
 * - <Skeleton.Text lines /> stacked text lines
 * Layouts that match real screens (metric list, cards, summary) are in SkeletonLayouts.jsx.
 *
 * The wrapper sets aria-busy on the region; skeletons themselves are aria-hidden.
 */
import './Skeleton.css';

export default function Skeleton({
  w = '100%',
  h = 16,
  radius = 'var(--radius-xs)',
  className = '',
  style,
}) {
  return (
    <span
      aria-hidden="true"
      className={`skeleton ${className}`}
      style={{ width: w, height: h, borderRadius: radius, ...style }}
    />
  );
}

Skeleton.Text = function SkeletonText({ lines = 2, last = '60%' }) {
  return (
    <span className="skeleton-text" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} h={12} w={i === lines - 1 ? last : '100%'} />
      ))}
    </span>
  );
};
