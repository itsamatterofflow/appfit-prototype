/**
 * MetricDetails: one metric over time, as a bar chart plus the same numbers in a table.
 * Figma: "metric details - desktop - week 12" (596:36260): icon + name (display/small),
 * definition line, "Edit" text button, "Last 12 Weeks / Since …" with a Weekly dropdown,
 * "chart widget" (AVERAGE + bars), zebra table (#, Week, Total).
 *
 * Not designed (built in the same style, logged in the plan): the Monthly option, and
 * the states for metrics that are collecting, unmapped, broken or not connected.
 *
 * Route: /metrics/:metricId. Props: none.
 */
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { motion } from 'motion/react';
import PageHeader from '../../components/AppShell/PageHeader';
import BarChart from '../../components/Charts/BarChart';
import Banner from '../../components/Banner/Banner';
import Button from '../../components/Button/Button';
import Skeleton from '../../components/Skeleton/Skeleton';
import { HeaderSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import NotFound from '../NotFound';
import { useTimeline } from '../../context/TimelineContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatLong, formatNumeric } from '../../utils/dates';
import {
  aggregate,
  describeMetric,
  formatValue,
  monthlyBuckets,
  weeklyBuckets,
} from '../../utils/metrics';
import { fadeIn } from '../../utils/motion';
import './MetricDetails.css';

const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

const RANGES = {
  weekly: { label: 'Weekly', unit: 'Week', count: 12 },
  monthly: { label: 'Monthly', unit: 'Month', count: 12 },
};

function DetailsSkeleton() {
  return (
    <div className="metric-details" aria-hidden="true">
      <HeaderSkeleton />
      <Skeleton w={220} h={40} />
      <Skeleton h={260} radius="var(--radius-m)" />
      <Skeleton h={320} radius="var(--radius-m)" />
    </div>
  );
}

/** Copy and next step for metrics without data. */
function statusNotice(metric) {
  switch (metric.status) {
    case 'collecting':
      return {
        tone: 'info',
        text: `Amplitude is syncing ${metric.event}. Your first data point lands tomorrow morning.`,
      };
    case 'unmapped':
      return {
        tone: 'info',
        text: `${metric.name} isn't mapped to an event yet. Pick the Amplitude event that drives it to start tracking.`,
        action: { to: `/metrics/${metric.id}/edit`, label: 'Choose an Event' },
      };
    case 'error':
      return {
        tone: 'error',
        text: `We stopped receiving ${metric.event} 5 hours ago. It may have been renamed in your latest release.`,
        action: { to: `/metrics/${metric.id}/edit`, label: 'Fix Event Mapping' },
      };
    case 'empty':
      return {
        tone: 'info',
        text: 'Connect a data source to start tracking this metric.',
        action: { to: '/connectors', label: 'Connect a Data Source' },
      };
    default:
      return null;
  }
}

export default function MetricDetails() {
  const { metricId } = useParams();
  const { state, loading, switching } = useTimeline();
  const [range, setRange] = useState('weekly');
  const metric = state?.metrics?.find((m) => m.id === metricId);
  useDocumentTitle(metric?.name ?? 'Metric');

  const buckets = useMemo(() => {
    if (!metric?.series?.length) return [];
    const r = RANGES[range];
    const raw =
      range === 'weekly' ? weeklyBuckets(metric, r.count) : monthlyBuckets(metric, r.count);
    return raw.map((b, i) => ({
      ...b,
      label:
        range === 'weekly'
          ? `Week of ${formatLong(b.start)}${b.partial ? ' (so far)' : ''}`
          : `${month.format(b.start)}${b.partial ? ' (so far)' : ''}`,
      short: `${r.unit} ${i + 1}`,
      cell: range === 'weekly' ? formatNumeric(b.start) : month.format(b.start),
    }));
  }, [metric, range]);

  if (loading || switching || !state) return <DetailsSkeleton />;
  if (!metric) return <NotFound title="Metric not found" />;

  const r = RANGES[range];
  const notice = statusNotice(metric);
  const n = buckets.length;
  // The current period is partial, so leave it out of the average.
  const complete = buckets.filter((b) => !b.partial);
  const average = n ? aggregate(complete.length ? complete : buckets, 'avg') : null;
  const valueHeading = metric.agg === 'avg' ? 'Daily Average' : 'Total';

  return (
    <div className="metric-details">
      <PageHeader
        title={metric.name}
        icon={metric.icon}
        subtitle={describeMetric(metric)}
        back={{ to: '/metrics', label: 'Back to Metrics' }}
        showUser={false}
        actions={
          <Button as={Link} to={`/metrics/${metric.id}/edit`} variant="text" size="medium">
            Edit
          </Button>
        }
      />

      {notice && (
        <div className="metric-details__notice">
          <Banner tone={notice.tone}>{notice.text}</Banner>
          {notice.action && (
            <Button as={Link} to={notice.action.to} variant="tonal" block>
              {notice.action.label}
            </Button>
          )}
        </div>
      )}

      {n > 0 && (
        <motion.div className="metric-details__body" {...fadeIn}>
          <div className="metric-details__range">
            <div>
              <h2 className="metric-details__range-title">
                {n === 1 ? `This ${r.unit}` : `Last ${n} ${r.unit}s`}
              </h2>
              <p className="metric-details__since">Since {formatLong(buckets[0].start)}</p>
            </div>
            <label className="metric-details__select">
              <span className="visually-hidden">Group by</span>
              <select value={range} onChange={(e) => setRange(e.target.value)}>
                {Object.entries(RANGES).map(([id, o]) => (
                  <option key={id} value={id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <section className="metric-details__chart" aria-label={`${metric.name} chart`}>
            <BarChart
              key={range}
              buckets={buckets}
              format={metric.format}
              average={average}
              averageLabel="Average"
            />
          </section>

          <div className="metric-table__wrap">
            <table className="metric-table">
              <caption className="visually-hidden">
                {metric.name}, {r.label.toLowerCase()}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="metric-table__num">
                    <span className="visually-hidden">Number</span>
                  </th>
                  <th scope="col">{r.unit}</th>
                  <th scope="col">{valueHeading}</th>
                </tr>
              </thead>
              <tbody>
                {buckets.map((b, i) => (
                  <tr key={b.start.toISOString()}>
                    <td className="metric-table__num">{i + 1}</td>
                    <th scope="row">
                      {b.cell}
                      {b.partial && <span className="metric-table__partial"> (so far)</span>}
                    </th>
                    <td>{formatValue(b.value, metric.format)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
