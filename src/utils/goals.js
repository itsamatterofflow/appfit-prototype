/**
 * Goal math: a goal is a target for one metric per week or month.
 *
 * Progress uses a straight-line projection of the period so far (sum metrics) or the
 * average so far (avg/percent metrics), so a Tuesday check-in is meaningful:
 *   projected >= target       → On Track
 *   projected >= 90% of target → At Risk
 *   otherwise                  → Behind
 */
import { addDays, startOfDay, toKey } from './dates';
import { aggregate, monthlyBuckets, slice, weekWindow, weeklyBuckets } from './metrics';

export const STATUS = {
  on: { label: 'On Track', tone: 'success' },
  risk: { label: 'At Risk', tone: 'warning' },
  behind: { label: 'Behind', tone: 'error' },
  waiting: { label: 'Waiting for data', tone: 'neutral' },
};

function periodWindow(period, today = new Date()) {
  if (period === 'month') {
    const t = startOfDay(today);
    const start = new Date(t.getFullYear(), t.getMonth(), 1);
    const end = new Date(t.getFullYear(), t.getMonth() + 1, 0);
    return { start, end, days: end.getDate() };
  }
  const w = weekWindow(0, today);
  return { start: w.start, end: w.end, days: 7 };
}

/** Where a goal stands right now. */
export function goalProgress(goal, metric, today = new Date()) {
  const series = metric?.series ?? [];
  if (!metric || metric.status !== 'ok' || !series.length) {
    return { status: 'waiting', value: null, projected: null, ratio: 0, history: [] };
  }
  const { start, end, days } = periodWindow(goal.period, today);
  const points = slice(series, start, end);
  const value = aggregate(points, metric.agg);
  const projected =
    value === null ? null : metric.agg === 'sum' ? (value / points.length) * days : value;
  const ratio = projected === null ? 0 : projected / goal.target;
  const status =
    projected === null ? 'waiting' : ratio >= 1 ? 'on' : ratio >= 0.9 ? 'risk' : 'behind';

  // Last 8 complete periods: did each one hit the target?
  const buckets =
    goal.period === 'month' ? monthlyBuckets(metric, 9, today) : weeklyBuckets(metric, 9, today);
  const history = buckets
    .filter((b) => !b.partial)
    .slice(-8)
    .map((b) => ({ start: b.start, value: b.value, hit: b.value >= goal.target }));

  return { status, value, projected, ratio, history, daysIn: points.length, days };
}

/**
 * Suggested target: the average of the last 4 complete periods, plus a lift, rounded to
 * a number people would actually write down. Falls back to the data so far.
 */
export function suggestTarget(metric, { period = 'week', lift = 1.1, today = new Date() } = {}) {
  if (!metric?.series?.length) return null;
  const buckets = (
    period === 'month' ? monthlyBuckets(metric, 5, today) : weeklyBuckets(metric, 5, today)
  ).filter((b) => !b.partial);
  let base;
  if (buckets.length) {
    base = buckets.slice(-4).reduce((s, b) => s + b.value, 0) / Math.min(4, buckets.length);
  } else {
    const days = period === 'month' ? 30 : 7;
    const recent = slice(metric.series, addDays(today, -days), today);
    const v = aggregate(recent, metric.agg);
    base = metric.agg === 'sum' && recent.length ? (v / recent.length) * days : v;
  }
  if (base === null) return null;
  const raw = base * lift;
  if (metric.format === 'percent') return Math.round(raw * 100) / 100;
  const step = raw >= 10000 ? 500 : raw >= 1000 ? 50 : raw >= 100 ? 10 : 1;
  return Math.round(raw / step) * step;
}

/** Default due date: end of the current quarter. */
export function endOfQuarter(today = new Date()) {
  const q = Math.floor(today.getMonth() / 3);
  return toKey(new Date(today.getFullYear(), q * 3 + 3, 0));
}
