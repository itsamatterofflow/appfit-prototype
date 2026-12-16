/**
 * Main navigation. Figma "sidebar navigation/main" on Summary (152:56820) lists:
 * Metrics, Summary, Activity, Connectors, Goals, Settings (icons per Figma).
 */
export const NAV_ITEMS = [
  { to: '/metrics', label: 'Metrics', icon: 'chart-mixed' },
  { to: '/summary', label: 'Summary', icon: 'chart-line' },
  { to: '/activity', label: 'Activity', icon: 'bell' },
  { to: '/connectors', label: 'Connectors', icon: 'code-branch' },
  { to: '/goals', label: 'Goals', icon: 'bullseye' },
  { to: '/settings', label: 'Settings', icon: 'gear' },
];

/** Mobile bottom bar fits 5; Goals is reachable from the user menu on small screens. */
export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((i) => i.to !== '/goals');
