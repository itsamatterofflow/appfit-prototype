/**
 * storage.js: the prototype's entire "backend".
 *
 * Every read and write of app data goes through this file, and every function is async
 * with a fake network delay. Screens and contexts only call these functions, so a real
 * API could replace this file later without touching any screen.
 *
 * localStorage keys:
 *   appfit:session  -> the signed-in user (survives refresh)
 *   appfit:pending  -> sign-up / password-reset flow in progress (email awaiting a code)
 *   appfit:state    -> project, connectors, metrics, activity for the current timeline
 *   appfit:theme    -> 'light' | 'dark' (read before first paint in index.html)
 *   appfit:demo-panel -> whether the Demo timeline panel is expanded
 *
 * Auth is fake by design: any well-formed email + password signs in, and passwords are
 * never stored.
 */
import { fakeDelay } from './delay';
import { buildTimeline, TIMELINES } from '../seed';
import { DEMO_USER, PRODUCT } from '../seed/catalog';

const KEYS = {
  session: 'appfit:session',
  pending: 'appfit:pending',
  state: 'appfit:state',
  theme: 'appfit:theme',
  demoPanel: 'appfit:demo-panel',
};

// ---------- low-level helpers (sync, private) ----------

function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    // Corrupt JSON or storage disabled (private mode): behave as if empty.
    return fallback;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded / storage disabled: the prototype keeps working in memory for this visit.
  }
}

/** Simulated server error for the designed "Something went wrong" banners. */
export class RequestError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'RequestError';
    this.field = field || null;
  }
}

function userFromEmail(email, extra = {}) {
  const local = email.split('@')[0].replace(/[._-]+/g, ' ');
  const [first = 'there', ...rest] = local.split(' ');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    id: `u_${Date.now().toString(36)}`,
    firstName: cap(first),
    lastName: rest.map(cap).join(' '),
    email: email.trim().toLowerCase(),
    role: 'Product Manager',
    ...extra,
  };
}

// ---------- session ----------

/** Current user or null. Sync read so the app can render the right shell on first paint. */
export function getSessionSync() {
  return read(KEYS.session);
}

export async function signIn({ email }) {
  await fakeDelay();
  // Demo hook: this address shows the designed server-error banner.
  if (email.trim().toLowerCase() === 'error@appfit.io') {
    throw new RequestError('Something went wrong. Please try again.');
  }
  const existing = read(KEYS.session);
  const user = existing?.email === email.trim().toLowerCase() ? existing : userFromEmail(email);
  write(KEYS.session, user);
  // Returning users land in a populated app; seed one if there's no state yet.
  if (!read(KEYS.state)) write(KEYS.state, buildTimeline('oneYear'));
  return user;
}

export async function signOut() {
  await fakeDelay(300, 500);
  write(KEYS.session, null);
}

// ---------- sign up + email verification ----------

export async function signUp({ firstName, lastName, email }) {
  await fakeDelay();
  const user = userFromEmail(email, { firstName: firstName.trim(), lastName: lastName.trim() });
  write(KEYS.pending, { kind: 'signup', user });
  return { email: user.email };
}

export function getPending() {
  return read(KEYS.pending);
}

/** Verify the 6-digit code. Any code works except "000000" (designed error state). */
export async function verifyCode(code) {
  await fakeDelay();
  if (code === '000000') {
    throw new RequestError("That code didn't work. Check the email or request a new code.", 'code');
  }
  const pending = read(KEYS.pending);
  if (!pending) throw new RequestError('This code has expired. Start over to get a new one.');
  if (pending.kind === 'signup') {
    write(KEYS.session, pending.user);
    // A brand-new account starts at the beginning of the timeline.
    write(KEYS.state, buildTimeline('firstTime'));
    write(KEYS.pending, null);
    return { kind: 'signup', user: pending.user };
  }
  write(KEYS.pending, { ...pending, verified: true });
  return { kind: 'reset' };
}

export async function resendCode() {
  await fakeDelay(500, 800);
  return { sentTo: read(KEYS.pending)?.user?.email || read(KEYS.pending)?.email };
}

// ---------- forgot password ----------

export async function requestPasswordReset(email) {
  await fakeDelay();
  // Demo hook, as on Sign In: this address shows the designed server error.
  if (email.trim().toLowerCase() === 'error@appfit.io') {
    throw new RequestError('Something went wrong. Please try again.');
  }
  write(KEYS.pending, { kind: 'reset', email: email.trim().toLowerCase() });
  return { email };
}

export async function resetPassword() {
  await fakeDelay();
  const pending = read(KEYS.pending);
  write(KEYS.pending, null);
  return { email: pending?.email };
}

export function clearPending() {
  write(KEYS.pending, null);
}

// ---------- app state (timeline-driven) ----------

/** Current app state; creates the 1-year state for a session without any. */
export function getStateSync() {
  return read(KEYS.state);
}

export async function loadState() {
  await fakeDelay(400, 700);
  let state = read(KEYS.state);
  if (!state) {
    state = buildTimeline('oneYear');
    write(KEYS.state, state);
  }
  return state;
}

/**
 * Switch the demo timeline: rebuild state from that timeline's seed.
 * Also makes sure someone is signed in, so the demo can jump straight into the app.
 */
export async function setTimeline(id) {
  await fakeDelay();
  const state = buildTimeline(id);
  write(KEYS.state, state);
  if (!read(KEYS.session)) write(KEYS.session, { ...DEMO_USER });
  return { state, user: read(KEYS.session) };
}

/**
 * Demo links: `?demo=oneYear` (or any timeline id) signs in the demo user with that much data.
 * Runs before the app's first render, so it's sync and has no fake delay. The Demo panel starts
 * closed, so it doesn't cover the page in a small frame. Returns whether a demo was started.
 */
export function startDemoSync(id) {
  if (!TIMELINES.some((t) => t.id === id)) return false;
  write(KEYS.state, buildTimeline(id));
  write(KEYS.session, { ...DEMO_USER });
  if (read(KEYS.demoPanel) === null) write(KEYS.demoPanel, false);
  return true;
}

/** Apply a change to the stored state and return the new state. */
async function update(mutator, delay = [600, 1000]) {
  await fakeDelay(...delay);
  const state = read(KEYS.state) || buildTimeline('firstTime');
  const next = mutator(structuredClone(state));
  write(KEYS.state, next);
  return next;
}

export const completeOnboarding = (answers) =>
  update((s) => {
    s.project = { ...s.project, ...answers, onboarded: true };
    return s;
  });

export const connectSource = ({ id, name }) =>
  update((s) => {
    if (!s.connectors.some((c) => c.id === id)) {
      s.connectors.push({ id, name, status: 'connected', connectedAt: new Date().toISOString() });
      s.activity.unshift({
        id: `a_${Date.now()}`,
        type: 'connector',
        text: `You added ${name} Destination as a Connector.`,
        link: `${name} Destination`,
        at: new Date().toISOString(),
      });
      // Once a source is connected, empty metrics start collecting.
      s.metrics = s.metrics.map((m) => (m.status === 'empty' ? { ...m, status: 'collecting' } : m));
    }
    return s;
  });

export const disconnectSource = (id) =>
  update((s) => {
    const c = s.connectors.find((x) => x.id === id);
    s.connectors = s.connectors.filter((x) => x.id !== id);
    if (c) {
      s.activity.unshift({
        id: `a_${Date.now()}`,
        type: 'connector',
        text: `You disconnected ${c.name}. Metrics that use it stop updating.`,
        at: new Date().toISOString(),
      });
    }
    return s;
  });

export const saveMetric = (metric) =>
  update((s) => {
    const i = s.metrics.findIndex((m) => m.id === metric.id);
    if (i >= 0) s.metrics[i] = { ...s.metrics[i], ...metric };
    else s.metrics.unshift({ status: 'collecting', series: [], ...metric });
    return s;
  });

export const deleteMetric = (id) =>
  update((s) => {
    s.metrics = s.metrics.filter((m) => m.id !== id);
    return s;
  });

/** Create or update a goal. New goals are announced in Activity. */
export const saveGoal = (goal, announcement) =>
  update((s) => {
    s.goals = s.goals ?? [];
    const i = s.goals.findIndex((g) => g.id === goal.id);
    if (i >= 0) s.goals[i] = { ...s.goals[i], ...goal };
    else {
      s.goals.push({ createdAt: new Date().toISOString(), ...goal });
      s.activity.unshift({
        id: `a_${Date.now()}`,
        type: 'goal',
        text: announcement,
        at: new Date().toISOString(),
      });
    }
    return s;
  });

export const deleteGoal = (id) =>
  update((s) => {
    s.goals = (s.goals ?? []).filter((g) => g.id !== id);
    return s;
  });

export const updateProject = (patch) =>
  update((s) => {
    s.project = { ...s.project, ...patch };
    return s;
  });

/** Invite: { firstName, lastName, email, position, access ('Admin' | 'Viewer') }. */
export const inviteMember = ({ firstName, lastName, email, position, access }) =>
  update((s) => {
    const u = userFromEmail(email, {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role: position,
      access,
      invited: true,
      invitedAt: new Date().toISOString(),
    });
    s.team.push(u);
    return s;
  });

export const resendInvite = (id) =>
  update((s) => {
    const m = s.team.find((t) => t.id === id);
    if (m) m.invitedAt = new Date().toISOString();
    return s;
  });

export const removeMember = (id) =>
  update((s) => {
    s.team = s.team.filter((m) => m.id !== id);
    return s;
  });

export async function updateProfile(patch) {
  await fakeDelay();
  const user = { ...read(KEYS.session), ...patch };
  write(KEYS.session, user);
  return user;
}

// ---------- demo panel UI preference ----------

export const getDemoPanelOpen = () => read(KEYS.demoPanel, true);
export const setDemoPanelOpen = (open) => write(KEYS.demoPanel, open);

// ---------- theme + reset ----------

// Stored as a raw string (not JSON) because index.html reads it before React loads.
export function getTheme() {
  try {
    return localStorage.getItem(KEYS.theme);
  } catch {
    return null;
  }
}

export function setTheme(theme) {
  try {
    if (theme) localStorage.setItem(KEYS.theme, theme);
    else localStorage.removeItem(KEYS.theme);
  } catch {
    /* storage disabled: theme still applies for this visit */
  }
}

/** "Reset demo": clear everything this prototype stored (theme preference is kept). */
export async function resetDemo() {
  await fakeDelay(400, 600);
  [KEYS.session, KEYS.pending, KEYS.state].forEach((k) => write(k, null));
}

export { PRODUCT };
