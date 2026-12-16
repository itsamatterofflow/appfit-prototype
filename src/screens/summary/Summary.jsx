/**
 * Summary: the team's weekly view: focus, focused metric, recommendations, activity.
 * Figma:
 * - "summary - desktop - start" (152:56439): focused metric has no event yet, with a
 *   "How do I add events?" tip and an Event Name + Save row
 * - "summary - desktop - day 1" (152:56636): "Why don't I see any data?" tip, metric "No Data"
 * - "summary - desktop - week 1" (152:56820): focused metric value + area chart, 1D/1W toggle
 * - mobile versions (152:56300, 143:44362, 145:46659): one column, Activity last
 *
 * Desktop is two columns: main (Team Focus, Focused Metrics, Recommended Metrics) and an
 * Activity column. Deviation: the start frame titles the page "Weekly Summary"; the nav and
 * the other frames say "Summary", so this uses "Summary" everywhere.
 *
 * Props: none (reads the timeline state)
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import PageHeader from '../../components/AppShell/PageHeader';
import ActivityFeed from '../../components/Activity/ActivityFeed';
import AreaChart from '../../components/Charts/AreaChart';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import Skeleton from '../../components/Skeleton/Skeleton';
import { HeaderSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useCountUp } from '../../hooks/useCountUp';
import * as storage from '../../utils/storage';
import { addDays, formatLong, fromKey, startOfDay, toKey } from '../../utils/dates';
import {
  formatValue,
  hourlySeries,
  minWeekOffset,
  summarize,
  weekWindow,
} from '../../utils/metrics';
import { EASE_OUT, itemVariants, listVariants } from '../../utils/motion';
import { RECOMMENDED } from '../../seed/catalog';
import logomark from '../../assets/brand/logomark.svg';
import '../../components/Metric/Metric.css';
import './Summary.css';

const weekday = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

/* ---------- tip ---------- */

/** Figma "How do I add events? / Answer" tip: green card, AppFit mark, dismiss. */
function HelpTip({ question, answer, onDismiss }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="help-tip"
      initial={reduce ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <span className="help-tip__mark" aria-hidden="true">
        <img src={logomark} alt="" width="18" height="15" />
      </span>
      <div className="help-tip__body">
        <p className="help-tip__q">{question}</p>
        <button
          type="button"
          className="help-tip__toggle"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Hide answer' : 'Answer'}
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.p
              className="help-tip__a"
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              {answer}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <button
        type="button"
        className="help-tip__close"
        onClick={onDismiss}
        aria-label="Dismiss tip"
      >
        <Icon name="xmark" />
      </button>
    </motion.div>
  );
}

/* ---------- focused metric ---------- */

function EventForm({ metric, onSaved }) {
  const { act } = useTimeline();
  const toast = useToast();
  const [event, setEvent] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const name = event.trim();
    if (!name) return setError('Enter the event name exactly as your app sends it.');
    if (!/^[A-Za-z][\w .:-]*$/.test(name))
      return setError('Event names start with a letter, like app_installed.');
    setError(null);
    setSaving(true);
    try {
      await act(storage.saveMetric, { id: metric.id, event: name, status: 'collecting' });
      toast.success(`${metric.name} will fill in once ${name} fires.`);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="event-form" onSubmit={submit} noValidate>
      <label className="visually-hidden" htmlFor="focus-event">
        Event name for {metric.name}
      </label>
      <input
        id="focus-event"
        className={`event-form__input ${error ? 'is-error' : ''}`}
        placeholder="Event Name"
        value={event}
        onChange={(e) => setEvent(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'focus-event-error' : undefined}
        autoComplete="off"
        spellCheck={false}
      />
      <Button type="submit" size="medium" loading={saving}>
        Save
      </Button>
      {error && (
        <p id="focus-event-error" className="event-form__error">
          <Icon name="triangle-exclamation" size={12} />
          {error}
        </p>
      )}
    </form>
  );
}

function FocusValue({ value, format }) {
  const animated = useCountUp(value);
  return <span className="focus-card__value">{formatValue(animated, format)}</span>;
}

function FocusedMetrics({ metric, state }) {
  const [mode, setMode] = useState('week'); // 'day' | 'week'
  const [offset, setOffset] = useState(0);
  const [tipDismissed, setTipDismissed] = useState(false);
  const series = useMemo(() => metric?.series ?? [], [metric]);
  const hasData = metric?.status === 'ok' && series.length > 0;

  // Day mode steps back from the latest day with data; week mode uses calendar weeks.
  const latest = hasData ? fromKey(series[series.length - 1].date) : startOfDay();
  const first = hasData ? fromKey(series[0].date) : startOfDay();
  const minDay = Math.round((first - latest) / 86400000);
  const minWeek = minWeekOffset(hasData ? [metric] : []);

  const view = useMemo(() => {
    if (mode === 'day') {
      const day = addDays(latest, offset);
      const point = series.find((p) => p.date === toKey(day));
      return {
        label: weekday.format(day),
        value: point?.value ?? null,
        chart: hourlySeries(metric, point),
      };
    }
    const w = weekWindow(offset);
    const s = hasData ? summarize(metric, w) : null;
    // Chart the 7 days ending at the latest data point, so a partial week still reads as a week.
    return { label: w.range, value: s?.value ?? null, chart: s?.chart ?? [] };
    // latest is derived from series
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, offset, series, metric, hasData]);

  const canPrev = hasData && offset > (mode === 'day' ? minDay : minWeek);
  const canNext = hasData && offset < 0;
  const switchMode = (m) => {
    setMode(m);
    setOffset(0);
  };

  let content;
  if (!metric) {
    content = (
      <p className="focus-card__empty">
        Pick the metric that tells you whether your focus is working.{' '}
        <Link to="/goals">Choose a focus metric</Link>
      </p>
    );
  } else if (hasData) {
    content = (
      <Link to={`/metrics/${metric.id}`} className="focus-metric">
        <span className="focus-metric__head">
          <span className="focus-metric__swatch" aria-hidden="true" />
          <span className="focus-metric__name">{metric.name}</span>
          <Icon name="chevron-right" className="focus-metric__chev" />
        </span>
        <FocusValue value={view.value} format={metric.format} />
        <AreaChart
          key={`${mode}${offset}`}
          data={view.chart ?? []}
          height={140}
          label={`${metric.name}, ${view.label}`}
        />
      </Link>
    );
  } else {
    const start = metric.status === 'empty' || metric.status === 'unmapped';
    content = (
      <>
        <AnimatePresence>
          {!tipDismissed && (
            <HelpTip
              key={start ? 'add' : 'why'}
              question={start ? 'How do I add events?' : 'Why don’t I see any data?'}
              answer={
                start
                  ? 'Type the event name exactly as your app sends it to Amplitude, like app_installed. Not sure? In Amplitude, open Data → Events and copy it from there. Numbers show up within an hour of the next event.'
                  : 'Amplitude syncs to AppFit once a day. Events from your first day land tomorrow morning; after that, charts refresh every hour.'
              }
              onDismiss={() => setTipDismissed(true)}
            />
          )}
        </AnimatePresence>
        {start ? (
          <div className="focus-setup">
            <span className="focus-setup__head">
              <Icon name={metric.icon} />
              <span>
                <span className="focus-setup__name">{metric.name}</span>
                <span className="focus-setup__status">No Data</span>
              </span>
            </span>
            <EventForm metric={metric} />
          </div>
        ) : (
          <Link to={`/metrics/${metric.id}`} className="metric-row">
            <Icon name={metric.icon} className="metric-row__icon" />
            <span className="metric-row__text">
              <span className="metric-row__name">{metric.name}</span>
              <span className="metric-row__status">
                {metric.status === 'error' ? 'Something went wrong' : 'No Data'}
              </span>
            </span>
            <Icon name="chevron-right" className="metric-row__chev" />
          </Link>
        )}
      </>
    );
  }

  return (
    <section className="summary-card focus-card" aria-labelledby="focused-title">
      <div className="focus-card__bar">
        <div>
          <h3 id="focused-title" className="focus-card__title">
            Focused Metrics
          </h3>
          <p className="focus-card__range" aria-live="polite">
            {view.label}
          </p>
        </div>
        <div className="focus-card__controls">
          <div className="toggle" role="group" aria-label="Time range">
            {[
              ['day', '1D', 'One day'],
              ['week', '1W', 'One week'],
            ].map(([id, text, label]) => (
              <button
                key={id}
                type="button"
                className={`toggle__btn ${mode === id ? 'is-on' : ''}`}
                aria-pressed={mode === id}
                aria-label={label}
                disabled={!hasData}
                onClick={() => switchMode(id)}
              >
                {text}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="step-btn"
            aria-label={mode === 'day' ? 'Previous day' : 'Previous week'}
            disabled={!canPrev}
            onClick={() => setOffset((o) => o - 1)}
          >
            <Icon name="chevron-left" />
          </button>
          <button
            type="button"
            className="step-btn"
            aria-label={mode === 'day' ? 'Next day' : 'Next week'}
            disabled={!canNext}
            onClick={() => setOffset((o) => o + 1)}
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
      {content}
      {state.timeline === 'oneYear' && hasData && mode === 'week' && offset === 0 && (
        <p className="focus-card__note">
          Week to date through {formatLong(latest)}. Compare with{' '}
          <Link to={`/metrics/${metric.id}`}>the last 12 weeks</Link>.
        </p>
      )}
    </section>
  );
}

/* ---------- recommended ---------- */

function Recommended({ state }) {
  const { act } = useTimeline();
  const toast = useToast();
  const [adding, setAdding] = useState(null);
  const existing = new Set(state.metrics.map((m) => m.id));
  const list = RECOMMENDED.filter((r) => !existing.has(r.id));
  const firstTime = state.metrics.every((m) => m.status === 'empty');

  async function add(rec) {
    setAdding(rec.id);
    try {
      await act(storage.saveMetric, {
        ...rec,
        format: /Rate|Retention/.test(rec.name) ? 'percent' : 'count',
        agg: /Rate|Retention|Avg/.test(rec.name) ? 'avg' : 'sum',
        team: false,
        status: 'unmapped',
        series: [],
      });
      toast.success(`${rec.name} added. Choose its event on the Metrics page to start tracking.`);
    } finally {
      setAdding(null);
    }
  }

  return (
    <section className="summary-section" aria-labelledby="recommended-title">
      <div>
        <h2 id="recommended-title" className="summary-heading">
          Recommended Metrics
        </h2>
        <p className="summary-desc">
          {list.length === 0
            ? 'You’re tracking every metric we recommend. Nice.'
            : firstTime
              ? 'There are no other metrics. Add one now.'
              : `Teams focused on ${state.project.focus.toLowerCase()} usually track these too.`}
        </p>
      </div>
      {list.length > 0 && (
        <motion.ul
          className="rec-grid"
          role="list"
          variants={listVariants}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence initial={false}>
            {list.map((r) => (
              <motion.li
                key={r.id}
                className="rec"
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                layout
              >
                <Icon name={r.icon} className="rec__icon" />
                <span className="rec__text">
                  <span className="rec__name">{r.name}</span>
                  <span className="rec__cat">{r.category}</span>
                </span>
                <button
                  type="button"
                  className="rec__add"
                  aria-label={`Add ${r.name}`}
                  onClick={() => add(r)}
                  disabled={adding !== null}
                  aria-busy={adding === r.id || undefined}
                >
                  {adding === r.id ? (
                    <span className="rec__spinner" aria-hidden="true" />
                  ) : (
                    <Icon name="circle-plus" />
                  )}
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
      <div className="rec-actions">
        <Button
          as={Link}
          to="/metrics"
          variant="tonal"
          size="medium"
          leadingIcon="magnifying-glass"
        >
          Browse More
        </Button>
        <Button as={Link} to="/metrics/new" variant="text" size="medium" leadingIcon="circle-plus">
          Custom
        </Button>
      </div>
    </section>
  );
}

/* ---------- page ---------- */

function SummarySkeleton() {
  return (
    <div className="summary" aria-hidden="true">
      <HeaderSkeleton />
      <div className="summary__grid">
        <div className="summary__main">
          <Skeleton w={140} h={24} />
          <Skeleton h={64} radius="var(--radius-m)" />
          <Skeleton h={300} radius="var(--radius-m)" />
        </div>
        <div className="summary__aside">
          <Skeleton h={200} radius="var(--radius-m)" />
        </div>
      </div>
    </div>
  );
}

export default function Summary() {
  useDocumentTitle('Summary');
  const { state, loading, switching } = useTimeline();
  if (loading || switching || !state) return <SummarySkeleton />;

  const focusMetric = state.metrics.find((m) => m.id === state.project.focusMetric);
  const showRecommended = state.metrics.some((m) => m.status !== 'empty');

  return (
    <div className="summary">
      <PageHeader title="Summary" />
      <div className="summary__grid">
        <div className="summary__main">
          <section className="summary-section" aria-labelledby="focus-title">
            <h2 id="focus-title" className="summary-heading">
              Team Focus
            </h2>
            <Link to="/goals" className="summary-card focus-link">
              <Icon name="star" className="focus-link__icon" />
              <span className="focus-link__text">
                <span className="focus-link__title">Current Focus</span>
                <span className="focus-link__value">{state.project.focus}</span>
              </span>
              <Icon name="chevron-right" className="focus-link__chev" />
            </Link>
            <FocusedMetrics metric={focusMetric} state={state} />
          </section>
          {showRecommended && <Recommended state={state} />}
        </div>

        <aside className="summary__aside" aria-labelledby="activity-title">
          <div className="summary-aside__head">
            <h2 id="activity-title" className="summary-aside__title">
              Activity
            </h2>
            <p className="summary-desc">
              Any important updates or changes to your project will be filed in Activity.
            </p>
          </div>
          <div className="summary-card summary-card--pad">
            <ActivityFeed items={state.activity} limit={4} />
            {state.activity.length > 4 && (
              <Link to="/activity" className="summary-more">
                View all activity
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
