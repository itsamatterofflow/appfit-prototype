/**
 * Activity: everything that happened in the project, grouped by when.
 * Figma: no full Activity screen is designed. This reuses the Summary "Activity" panel
 * (152:56820) items in the standard page layout, grouped Today / This week / Earlier, with
 * a type filter. Logged as an undesigned screen in IMPLEMENTATION_PLAN.md.
 *
 * Props: none (reads the timeline state)
 */
import { useState } from 'react';
import PageHeader from '../../components/AppShell/PageHeader';
import ActivityFeed from '../../components/Activity/ActivityFeed';
import { MetricListSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useTimeline } from '../../context/TimelineContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { startOfDay, startOfWeek } from '../../utils/dates';
import '../summary/Summary.css';
import './Activity.css';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'metrics', label: 'Metrics', types: ['alert', 'goal'] },
  { id: 'team', label: 'Team', types: ['member'] },
  { id: 'connectors', label: 'Connectors', types: ['connector'] },
];

function group(items) {
  const today = startOfDay().getTime();
  const week = startOfWeek().getTime();
  const groups = [
    { id: 'today', label: 'Today', items: [] },
    { id: 'week', label: 'Earlier this week', items: [] },
    { id: 'earlier', label: 'Earlier', items: [] },
  ];
  for (const item of items) {
    const t = new Date(item.at).getTime();
    groups[t >= today ? 0 : t >= week ? 1 : 2].items.push(item);
  }
  return groups.filter((g) => g.items.length);
}

export default function Activity() {
  useDocumentTitle('Activity');
  const { state, loading, switching } = useTimeline();
  const [filter, setFilter] = useState('all');

  if (loading || switching || !state) {
    return (
      <>
        <PageHeader title="Activity" />
        <MetricListSkeleton cards={0} rows={4} />
      </>
    );
  }

  const active = FILTERS.find((f) => f.id === filter);
  const items = active.types
    ? state.activity.filter((a) => active.types.includes(a.type))
    : state.activity;
  const groups = group(items);

  return (
    <>
      <PageHeader
        title="Activity"
        subtitle="Important updates and changes to your project, newest first."
      />
      <div className="activity-page">
        <div className="activity-filters" role="group" aria-label="Filter activity">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip ${filter === f.id ? 'is-selected' : ''}`}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {groups.length === 0 ? (
          <p className="summary-desc">No {active.label.toLowerCase()} activity yet.</p>
        ) : (
          groups.map((g) => (
            <section key={g.id} className="activity-group" aria-labelledby={`act-${g.id}`}>
              <h2 id={`act-${g.id}`} className="activity-group__title">
                {g.label}
              </h2>
              <div className="summary-card summary-card--pad">
                <ActivityFeed key={filter} items={g.items} />
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
