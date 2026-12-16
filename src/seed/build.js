/**
 * Helpers shared by the four timeline seed files.
 * Every seed exports build(now) so dates are always relative to the moment the demo loads.
 */
import { METRICS, TEAM_METRIC, PRODUCT, TEAMMATES } from './catalog';
import { endOfQuarter, suggestTarget } from '../utils/goals';

/** Metric record = catalog entry + per-state status and data. */
export function metric(def, { status, series = [], error } = {}) {
  return { ...def, status, series, error: error || null };
}

export function allMetrics(statusFor) {
  return [TEAM_METRIC, ...METRICS].map((def) => metric(def, statusFor(def)));
}

export function minutesAgo(now, m) {
  return new Date(now.getTime() - m * 60000).toISOString();
}

export function baseProject(overrides = {}) {
  return { ...PRODUCT, ...overrides };
}

export const teammate = (id) => TEAMMATES.find((t) => t.id === id);

/** A seeded goal whose target is set from the metric's own recent data. */
export function goal(metrics, metricId, { lift, owner, period = 'week', now }) {
  const metric = metrics.find((m) => m.id === metricId);
  return {
    id: `g_${metricId}`,
    metricId,
    period,
    target: suggestTarget(metric, { period, lift, today: now }),
    due: endOfQuarter(now),
    owner,
    createdAt: new Date(now.getTime() - 20 * 86400000).toISOString(),
  };
}
