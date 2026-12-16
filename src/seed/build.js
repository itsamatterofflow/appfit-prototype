/**
 * Helpers shared by the four timeline seed files.
 * Every seed exports build(now) so dates are always relative to the moment the demo loads.
 */
import { METRICS, TEAM_METRIC, PRODUCT, TEAMMATES } from './catalog';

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
