/**
 * Shared seed content: the product, the people and the metric catalog.
 *
 * Figma uses placeholders ("{Team Name}", "Metric Name", "500"). These are replaced with a
 * realistic story: a PM on the Growth team at Tally, a receipt-scanning budgeting app on
 * iOS, Android and Web, with Amplitude as the analytics source.
 */

export const PRODUCT = {
  name: 'Tally',
  company: 'Tally Labs',
  team: 'Growth',
  companyAge: '2-5 years',
  industry: 'Fintech',
  platforms: ['iOS', 'Android', 'Web'],
  focus: 'Acquiring new users',
  focusMetric: 'new-installs',
};

/** Demo user used when the timeline is switched without signing up first. */
export const DEMO_USER = {
  id: 'u_demo',
  firstName: 'Matt',
  lastName: 'Reyes',
  email: 'matt@tallyapp.com',
  role: 'Product Manager',
  access: 'Admin',
};

export const TEAMMATES = [
  {
    id: 'u_johnny',
    firstName: 'Johnny',
    lastName: 'Appleseed',
    email: 'johnny@tallyapp.com',
    role: 'Engineer',
    access: 'Admin',
  },
  {
    id: 'u_priya',
    firstName: 'Priya',
    lastName: 'Natarajan',
    email: 'priya@tallyapp.com',
    role: 'Data Analyst',
    access: 'Viewer',
  },
  {
    id: 'u_sam',
    firstName: 'Sam',
    lastName: 'Okafor',
    email: 'sam@tallyapp.com',
    role: 'Designer',
    access: 'Viewer',
  },
];

/**
 * Metric catalog. Figma's "Standard Metrics" list (same names/icons/order), plus the
 * team metric from the "{Team Name} Metrics" section.
 *
 * - daily: typical value per day once the product is mature (1-year state)
 * - agg: how days roll up into a week. "sum" for counts, "avg" for users/rates
 * - format: "count" | "percent"
 * - event: the Amplitude event the metric is computed from
 */
export const METRICS = [
  {
    id: 'new-accounts',
    name: 'New Accounts',
    icon: 'users',
    category: 'Acquisition',
    daily: 340,
    agg: 'sum',
    format: 'count',
    event: 'account_created',
    calc: 'total number of times',
  },
  {
    id: 'new-installs',
    name: 'New Installs',
    icon: 'users',
    category: 'Acquisition',
    daily: 520,
    agg: 'sum',
    format: 'count',
    event: 'app_installed',
    calc: 'total number of times',
  },
  {
    id: 'active-users',
    name: 'Active Users',
    icon: 'wave-pulse',
    category: 'Engagement',
    daily: 6800,
    agg: 'avg',
    format: 'count',
    event: 'session_start',
    calc: 'number of unique users who',
  },
  {
    id: 'returning-users',
    name: 'Returning Users',
    icon: 'wave-pulse',
    category: 'Engagement',
    daily: 4100,
    agg: 'avg',
    format: 'count',
    event: 'session_start',
    calc: 'number of returning users who',
  },
  {
    id: 'screen-views',
    name: 'Screen Views',
    icon: 'wave-pulse',
    category: 'Engagement',
    daily: 58000,
    agg: 'sum',
    format: 'count',
    event: 'screen_viewed',
    calc: 'total number of times',
  },
  {
    id: 'total-sessions',
    name: 'Total Sessions',
    icon: 'wave-pulse',
    category: 'Engagement',
    daily: 9400,
    agg: 'sum',
    format: 'count',
    event: 'session_start',
    calc: 'total number of times',
  },
  {
    id: 'new-subscribers',
    name: 'New Subscribers',
    icon: 'envelope-open-dollar',
    category: 'Monetization',
    daily: 21,
    agg: 'sum',
    format: 'count',
    event: 'subscription_started',
    calc: 'total number of times',
  },
  {
    id: 'new-trials',
    name: 'New Trials',
    icon: 'envelope-open-dollar',
    category: 'Monetization',
    daily: 54,
    agg: 'sum',
    format: 'count',
    event: 'trial_started',
    calc: 'total number of times',
  },
  {
    id: 'total-purchases',
    name: 'Total Purchases',
    icon: 'envelope-open-dollar',
    category: 'Monetization',
    daily: 31,
    agg: 'sum',
    format: 'count',
    event: 'purchase_completed',
    calc: 'total number of times',
  },
];

export const TEAM_METRIC = {
  id: 'scan-retry-success',
  name: '% of scans that failed then succeeded',
  icon: 'wave-pulse',
  category: 'Team',
  team: true,
  daily: 0.68,
  agg: 'avg',
  format: 'percent',
  event: 'receipt_scan_succeeded',
  calc: 'share of failed receipt scans that later succeeded via',
};

/** Recommended metrics on the Summary page (Figma shows "Metric Name / Acquisition" x6). */
export const RECOMMENDED = [
  { id: 'activation-rate', name: 'Activation Rate', category: 'Activation', icon: 'users' },
  { id: 'd7-retention', name: 'Day 7 Retention', category: 'Retention', icon: 'wave-pulse' },
  {
    id: 'trial-to-paid',
    name: 'Trial-to-Paid Rate',
    category: 'Monetization',
    icon: 'envelope-open-dollar',
  },
  { id: 'receipts-scanned', name: 'Receipts Scanned', category: 'Engagement', icon: 'wave-pulse' },
  { id: 'session-length', name: 'Avg. Session Length', category: 'Engagement', icon: 'wave-pulse' },
  {
    id: 'churned-subscribers',
    name: 'Churned Subscribers',
    category: 'Monetization',
    icon: 'envelope-open-dollar',
  },
];

/** Connector options (Figma: "4.0 connect amplitude - initial"). */
export const CONNECTOR_OPTIONS = [
  { id: 'amplitude', name: 'Amplitude Data', description: 'Usage data' },
  { id: 'segment', name: 'Segment', description: 'Customer data platform' },
];

/**
 * Options for the metric editor (Figma "new metric", 915:256744 family).
 * Events are what Tally's Amplitude project actually sends.
 */
export const EVENTS = [
  'account_created',
  'app_installed',
  'session_start',
  'screen_viewed',
  'receipt_scanned',
  'receipt_scan_failed',
  'receipt_scan_succeeded',
  'budget_created',
  'bank_account_linked',
  'paywall_viewed',
  'trial_started',
  'subscription_started',
  'purchase_completed',
  'export_csv_downloaded',
];

export const MEASURES = [
  { id: 'total number of times', label: 'total number of times' },
  { id: 'number of unique users who', label: 'number of unique users' },
  { id: 'number of returning users who', label: 'number of returning users' },
];

export const FILTER_PROPERTIES = ['platform', 'app_version', 'country', 'plan'];

export const CATEGORIES = [
  { id: 'Acquisition', icon: 'users' },
  { id: 'Activation', icon: 'bullseye' },
  { id: 'Engagement', icon: 'wave-pulse' },
  { id: 'Retention', icon: 'refresh' },
  { id: 'Monetization', icon: 'envelope-open-dollar' },
];

export const METRIC_TYPES = [
  { id: 'north-star', label: 'North Star' },
  { id: 'input', label: 'Input metric' },
  { id: 'guardrail', label: 'Guardrail' },
];

export const VALUE_FORMATS = [
  { id: 'count', label: 'Whole Number' },
  { id: 'percent', label: 'Percentage' },
  { id: 'currency', label: 'Currency' },
];

export const OPERATORS = [
  { id: '+', icon: 'add', label: 'Plus' },
  { id: '-', icon: 'minus', label: 'Minus' },
  { id: '*', icon: 'xmark', label: 'Times' },
  { id: '/', icon: 'divide', label: 'Divided by' },
];
