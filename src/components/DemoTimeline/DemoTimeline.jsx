/**
 * DemoTimeline: floating, collapsible panel for jumping between timeline states.
 * NOT part of the AppFit design: it's prototype tooling, so it looks deliberately different
 * (dashed outline, "DEMO" tag, monospace label) and lives in its own <aside>, outside <main>.
 *
 * Behavior:
 * - Switching loads that state's seed (with a fake delay; screens show skeletons meanwhile).
 * - You stay on the current screen if it exists in the new state (routeExistsIn), otherwise
 *   you go to Metrics. From the sign-in/sign-up pages it signs in the demo user and opens
 *   the right landing page (Onboarding for "First time", Metrics otherwise).
 * - Hidden on the website pages.
 * - "Reset demo" asks for confirmation, clears localStorage and returns to Sign in.
 */
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import Button from '../Button/Button';
import Dialog from '../Dialog/Dialog';
import { TIMELINES } from '../../seed';
import { useTimeline } from '../../context/TimelineContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast/ToastContext';
import { routeExistsIn } from '../../utils/routeExists';
import { isSitePath } from '../../screens/website/sitePaths';
import * as storage from '../../utils/storage';
import './DemoTimeline.css';

const AUTH_PATHS = ['/sign-in', '/sign-up', '/verify-email', '/forgot-password'];

export default function DemoTimeline() {
  const { timeline, switching, switchTimeline, setState } = useTimeline();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(() => storage.getDemoPanelOpen());
  const [pending, setPending] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  function toggle() {
    setOpen((o) => {
      storage.setDemoPanelOpen(!o);
      return !o;
    });
  }

  async function choose(id) {
    if (switching || (id === timeline && user)) return;
    setPending(id);
    const next = await switchTimeline(id);
    setPending(null);
    const label = TIMELINES.find((t) => t.id === id).label;
    toast.info(`Showing the app ${id === 'firstTime' ? 'for a first-time user' : `${label} in`}.`);

    if (AUTH_PATHS.includes(pathname) || pathname.startsWith('/onboarding')) {
      navigate(next.project.onboarded ? '/metrics' : '/onboarding');
    } else if (!routeExistsIn(pathname, next)) {
      navigate('/metrics');
    }
  }

  async function reset() {
    setResetting(true);
    await storage.resetDemo();
    setUser(null);
    setState(null);
    setResetting(false);
    setConfirmReset(false);
    navigate('/sign-in');
    toast.success('Demo reset. Everything is back to the start.');
  }

  const activeId = user ? timeline : null;

  // The website isn't part of the app, so it has no timeline to control.
  if (isSitePath(pathname)) return null;

  return (
    <aside className={`demo-panel ${open ? 'is-open' : ''}`} aria-label="Demo controls">
      <button
        type="button"
        className="demo-panel__toggle"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="demo-panel-body"
      >
        <span className="demo-panel__tag">DEMO</span>
        <span className="demo-panel__name">Timeline</span>
        <Icon
          name="chevron-down"
          size={12}
          className={`demo-panel__chev ${open ? '' : 'is-collapsed'}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="demo-panel-body"
            className="demo-panel__body"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2 }}
          >
            <fieldset className="demo-panel__states" disabled={switching}>
              <legend className="visually-hidden">Jump to a point in time</legend>
              {TIMELINES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="demo-panel__state"
                  aria-pressed={activeId === t.id}
                  aria-busy={pending === t.id || undefined}
                  onClick={() => choose(t.id)}
                >
                  {pending === t.id ? (
                    <span className="demo-panel__dot" aria-hidden="true" />
                  ) : null}
                  {t.label}
                </button>
              ))}
            </fieldset>
            <p className="demo-panel__status" aria-live="polite">
              {switching ? 'Loading…' : user ? `Signed in as ${user.firstName}` : 'Signed out'}
            </p>
            <button
              type="button"
              className="demo-panel__reset"
              onClick={() => setConfirmReset(true)}
            >
              <Icon name="refresh" size={12} /> Reset demo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <Dialog
        open={confirmReset}
        onClose={() => !resetting && setConfirmReset(false)}
        title="Reset the demo?"
        description="This signs you out and clears everything the prototype saved in this browser: account, project, metrics and timeline. Your light/dark preference is kept."
        actions={
          <>
            <Button variant="text" onClick={() => setConfirmReset(false)} disabled={resetting}>
              Cancel
            </Button>
            <Button className="button--danger" onClick={reset} loading={resetting}>
              Reset demo
            </Button>
          </>
        }
      />
    </aside>
  );
}
