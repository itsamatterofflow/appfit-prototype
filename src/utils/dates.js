/** Small date helpers. All seed dates are calculated back from "today" so the demo never looks stale. */

export const DAY = 24 * 60 * 60 * 1000;

/** Local midnight for a date. */
export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** ISO date key, e.g. "2026-12-16" (local time). */
export function toKey(date) {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Sunday-start week containing the date, as in the Figma date picker ("Jan 1 - Jan 7"). */
export function startOfWeek(date = new Date()) {
  const d = startOfDay(date);
  return addDays(d, -d.getDay());
}

const short = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const withYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const numeric = new Intl.DateTimeFormat('en-US', {
  month: 'numeric',
  day: 'numeric',
  year: 'numeric',
});

/** "Jan 1 - Jan 7, 2023" */
export function formatRange(start, end) {
  return `${short.format(start)} - ${withYear.format(end)}`;
}
export const formatShort = (d) => short.format(d);
export const formatLong = (d) => withYear.format(d);
export const formatNumeric = (d) => numeric.format(d);

/** "2m", "3h", "4d" style relative time used in the Activity feed. */
export function timeAgo(iso, now = Date.now()) {
  const s = Math.max(1, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d`;
  const w = Math.round(d / 7);
  if (w < 52) return `${w}w`;
  return `${Math.round(d / 365)}y`;
}

/** "5m ago" / "just now", for sentences. */
export function agoPhrase(iso, now = Date.now()) {
  const t = timeAgo(iso, now);
  return t === 'now' ? 'just now' : `${t} ago`;
}
