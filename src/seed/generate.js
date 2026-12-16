/**
 * Series generators for seed data.
 *
 * generateDays() builds one entry per day: { date: 'YYYY-MM-DD', value }.
 * The shape is what a PM would expect from a consumer budgeting app:
 *  - weekday/weekend rhythm (people budget on Sunday evenings and Monday mornings)
 *  - a New Year spike (resolutions) and a smaller tax-season bump (Mar-Apr)
 *  - slow organic growth over the year, plus seeded noise
 */
import { addDays, startOfDay, toKey } from '../utils/dates';
import { createRandom, seedFrom } from '../utils/random';

const WEEKDAY = [1.12, 1.08, 1.0, 0.97, 0.94, 0.82, 0.9]; // Sun..Sat

function seasonality(date) {
  const doy = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  const newYear = 0.45 * Math.exp(-((doy - 6) ** 2) / (2 * 9 ** 2)); // peaks ~Jan 6
  const taxSeason = 0.15 * Math.exp(-((doy - 100) ** 2) / (2 * 14 ** 2)); // ~Apr 10
  return 1 + newYear + taxSeason;
}

/**
 * @param {object} metric  catalog entry (needs id, daily, format)
 * @param {number} days    how many days to generate, ending yesterday
 * @param {object} [opt]
 * @param {Date}   [opt.today]  anchor date (default: now)
 * @param {number} [opt.growth] total growth across the range (0.35 = +35%)
 * @param {number} [opt.scale]  multiplier on the mature daily value (young products are smaller)
 */
export function generateDays(metric, days, { today = new Date(), growth = 0.35, scale = 1 } = {}) {
  const random = createRandom(seedFrom(metric.id));
  const end = addDays(startOfDay(today), -1);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(end, -i);
    const progress = days > 1 ? 1 - i / (days - 1) : 1;
    if (metric.format === 'percent') {
      // Rates drift slowly upward as the team ships fixes; small daily noise, no weekday swing.
      const v = metric.daily - 0.08 * (1 - progress) + (random() - 0.5) * 0.06;
      out.push({
        date: toKey(date),
        value: Math.round(Math.min(0.99, Math.max(0.05, v)) * 1000) / 1000,
      });
      continue;
    }
    const trend = 1 - growth + growth * progress;
    const noise = 0.88 + random() * 0.24;
    const v = metric.daily * scale * trend * WEEKDAY[date.getDay()] * seasonality(date) * noise;
    out.push({ date: toKey(date), value: Math.max(0, Math.round(v)) });
  }
  return out;
}

/** The brief's "small function (365 days of entries)" for the 1-year state. */
export function generateYear(metric, today = new Date()) {
  return generateDays(metric, 365, { today, growth: 0.35 });
}
