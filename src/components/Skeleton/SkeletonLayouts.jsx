/**
 * Skeleton layouts that match real screens, used as Suspense fallbacks and while data loads.
 * Figma reference: "loading section" (417:74022) and "page loading" (417:78508).
 */
import Skeleton from './Skeleton';
import './SkeletonLayouts.css';

/** Header row: title + avatar. */
export function HeaderSkeleton() {
  return (
    <div className="sk-header" aria-hidden="true">
      <Skeleton w={160} h={32} />
      <Skeleton w={34} h={34} radius="50%" />
    </div>
  );
}

/** Metric list row (Figma "metric list item": 16 padding, 12 radius). */
export function MetricRowSkeleton() {
  return (
    <div className="sk-card sk-row" aria-hidden="true">
      <Skeleton w={20} h={20} radius="6px" />
      <Skeleton w="55%" h={14} />
    </div>
  );
}

/** Metric card with value + chart. */
export function MetricCardSkeleton() {
  return (
    <div className="sk-card sk-metric-card" aria-hidden="true">
      <div className="sk-row">
        <Skeleton w={20} h={20} radius="6px" />
        <Skeleton w="45%" h={14} />
      </div>
      <Skeleton w={90} h={28} />
      <Skeleton h={110} radius="var(--radius-s)" />
      <Skeleton w="70%" h={12} />
    </div>
  );
}

/** Whole Metrics page: date picker + two sections. */
export function MetricListSkeleton({ cards = 2, rows = 6 }) {
  return (
    <div className="sk-stack" aria-hidden="true">
      <div className="sk-between">
        <Skeleton w={130} h={28} />
        <Skeleton w={240} h={52} radius="var(--radius-s)" />
      </div>
      <Skeleton w={150} h={16} />
      <div className="sk-grid">
        {Array.from({ length: cards }, (_, i) => (
          <MetricCardSkeleton key={`c${i}`} />
        ))}
      </div>
      <Skeleton w={150} h={16} />
      <div className="sk-grid">
        {Array.from({ length: rows }, (_, i) => (
          <MetricRowSkeleton key={`r${i}`} />
        ))}
      </div>
    </div>
  );
}

/** Generic page: header + a few blocks. Used as the lazy-route fallback. */
export function PageSkeleton() {
  return (
    <div className="sk-page" role="status" aria-busy="true" aria-label="Loading page">
      <HeaderSkeleton />
      <MetricListSkeleton cards={0} rows={6} />
    </div>
  );
}

/** Auth card skeleton (lazy auth routes). */
export function AuthSkeleton() {
  return (
    <div className="sk-auth" role="status" aria-busy="true" aria-label="Loading">
      <Skeleton w="50%" h={32} style={{ margin: '0 auto' }} />
      <Skeleton h={56} />
      <Skeleton h={56} />
      <Skeleton h={56} radius="var(--radius-s)" />
    </div>
  );
}
