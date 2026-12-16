/**
 * Metric math: date windows, aggregation and trend, kept out of the components.
 *
 * Weeks are Sunday-Saturday, as in the Figma date picker ("Jan 1 - Jan 7"). The current
 * week is partial, so values are week-to-date and the trend compares the same weekdays of
 * the previous week (a fair comparison a PM would expect).
 */
import {
  addDays,
  formatRange,
  formatShort,
  fromKey,
  startOfDay,
  startOfWeek,
  toKey,
} from './dates';
import { createRandom, seedFrom } from './random';

/** Window for a week offset: 0 = this week, -1 = last week, ... */
export function weekWindow(offset = 0, today = new Date()) {
  const start = addDays(startOfWeek(today), offset * 7);
  const end = addDays(start, 6);
  return {
    start,
    end,
    label: offset === 0 ? 'This week' : offset === -1 ? 'Last Week' : formatRange(start, end),
    range: formatRange(start, end),
  };
}

/** Values whose date falls within [start, end] (inclusive). */
export function slice(series, start, end) {
  const a = toKey(start);
  const b = toKey(end);
  return series.filter((p) => p.date >= a && p.date <= b);
}

export function aggregate(points, agg) {
  if (!points.length) return null;
  const sum = points.reduce((s, p) => s + p.value, 0);
  return agg === 'avg' ? sum / points.length : sum;
}

/**
 * Summary for one metric in one week window.
 * Returns { value, previous, change (fraction, e.g. 0.12), days (data points used), chart }
 * where chart = the last 7 daily points ending at the window's last day with data.
 */
export function summarize(metric, window) {
  const series = metric.series || [];
  const inWindow = slice(series, window.start, window.end);
  if (!inWindow.length) return null;
  const value = aggregate(inWindow, metric.agg);
  // Same weekdays, one week earlier.
  const prevStart = addDays(window.start, -7);
  const prevEnd = addDays(fromKey(inWindow[inWindow.length - 1].date), -7);
  const prevPoints = slice(series, prevStart, prevEnd);
  const previous = prevPoints.length === inWindow.length ? aggregate(prevPoints, metric.agg) : null;
  const change = previous ? (value - previous) / previous : null;
  const lastDay = fromKey(inWindow[inWindow.length - 1].date);
  const chart = slice(series, addDays(lastDay, -6), lastDay);
  // Brand-new metrics have no previous week, so fall back to first day vs. latest day.
  const first = series[0];
  const latest = inWindow[inWindow.length - 1];
  const sinceFirst =
    change === null && first && latest.date > first.date && first.value
      ? { change: (latest.value - first.value) / first.value, date: fromKey(first.date) }
      : null;
  return { value, previous, change, sinceFirst, days: inWindow.length, chart };
}

/** Oldest week offset that still has data (so the "previous" arrow can be disabled). */
export function minWeekOffset(metrics, today = new Date()) {
  const first = metrics.flatMap((m) => (m.series?.length ? [m.series[0].date] : [])).sort()[0];
  if (!first) return 0;
  const weeks = Math.floor((startOfWeek(today) - startOfWeek(fromKey(first))) / (7 * 86400000));
  return -weeks;
}

/** Weekly buckets for the detail chart/table: [{ start, end, value }], oldest first. */
export function weeklyBuckets(metric, weeks, today = new Date()) {
  const out = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const w = weekWindow(-i, today);
    const pts = slice(metric.series || [], w.start, w.end);
    out.push({ start: w.start, end: w.end, value: aggregate(pts, metric.agg), partial: i === 0 });
  }
  return out.filter((b) => b.value !== null);
}

/** Monthly buckets (for the 1-year view). */
export function monthlyBuckets(metric, months, today = new Date()) {
  const out = [];
  const t = startOfDay(today);
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(t.getFullYear(), t.getMonth() - i, 1);
    const end = new Date(t.getFullYear(), t.getMonth() - i + 1, 0);
    const pts = slice(metric.series || [], start, end);
    out.push({ start, end, value: aggregate(pts, metric.agg), partial: i === 0 });
  }
  return out.filter((b) => b.value !== null);
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const currency = (short) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    notation: short ? 'compact' : 'standard',
  });
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 12,340 / 68.2% / 1.2M (compact for chart axes). */
export function formatValue(value, format, { compactNumbers = false } = {}) {
  if (value === null || value === undefined) return '—';
  if (format === 'percent') return `${(value * 100).toFixed(1)}%`;
  if (format === 'currency') return currency(compactNumbers).format(value);
  return compactNumbers ? compact.format(value) : whole.format(value);
}

export function formatChange(change) {
  return `${Math.abs(Math.round(change * 100))}%`;
}

/** Sentence used under metric cards (Figma: "New Accounts decreased 80% this week."). */
export function trendSentence(metric, summary, isCurrentWeek) {
  if (summary?.change === null && summary.sinceFirst) {
    const { change, date } = summary.sinceFirst;
    const pct = formatChange(change);
    if (pct === '0%') return `${metric.name} is flat since ${formatShort(date)}.`;
    return `Daily ${metric.name} ${change > 0 ? 'up' : 'down'} ${pct} since ${formatShort(date)}.`;
  }
  if (!summary || summary.change === null) return 'Not enough history to compare yet.';
  const pct = formatChange(summary.change);
  if (pct === '0%')
    return `${metric.name} held steady ${isCurrentWeek ? 'this week' : 'that week'}.`;
  const dir = summary.change > 0 ? 'increased' : 'decreased';
  return isCurrentWeek
    ? `${metric.name} ${dir} ${pct} vs. the same days last week.`
    : `${metric.name} ${dir} ${pct} vs. the week before.`;
}

/**
 * One-line definition under the metric name.
 * Figma: "The [total number of times] that [event_name] was performed."
 */
export function describeMetric(metric) {
  if (metric.description) return metric.description;
  const { calc, event } = metric;
  if (!calc || !event) return null;
  if (calc.endsWith(' who')) return `The ${calc} performed ${event}.`;
  if (calc.endsWith(' via')) return `The ${calc.slice(0, -4)}, from ${event}.`;
  return `The ${calc} that ${event} was performed.`;
}

const OPS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => (b ? a / b : null),
};

/** Computed metric: combine two daily series on matching dates. */
export function combineSeries(a = [], b = [], op) {
  const byDate = new Map(b.map((p) => [p.date, p.value]));
  return a
    .filter((p) => byDate.has(p.date))
    .map((p) => ({ date: p.date, value: OPS[op](p.value, byDate.get(p.date)) }))
    .filter((p) => p.value !== null && Number.isFinite(p.value));
}

/**
 * Hourly points for one day (the Summary "1D" view). The seed data is daily, so this spreads
 * a day's value over 24 hours with a realistic curve: quiet overnight, a lunch bump and an
 * evening peak, when people scan receipts after dinner. Deterministic per metric + day.
 */
export function hourlySeries(metric, point) {
  if (!point) return [];
  const random = createRandom(seedFrom(`${metric.id}:${point.date}`));
  const weights = Array.from({ length: 24 }, (_, h) => {
    const base = 0.25 + Math.exp(-((h - 20) ** 2) / 14) + 0.55 * Math.exp(-((h - 12.5) ** 2) / 6);
    return base * (0.85 + random() * 0.3);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const mean = total / 24;
  return weights.map((w, h) => ({
    date: `${point.date}T${String(h).padStart(2, '0')}`,
    value: metric.agg === 'avg' ? point.value * (w / mean) : point.value * (w / total),
  }));
}
