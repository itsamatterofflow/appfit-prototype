/**
 * Goals: the team's focus and its metric targets.
 * Figma: not designed. Built from existing patterns: "Current Focus" row from Summary
 * (152:56820), metric cards (111:19505), chips from the metric editor (915:258513), the
 * side sheet (915:256744) and the status banners. Logged in IMPLEMENTATION_PLAN.md.
 *
 * A goal = one metric + a weekly or monthly target + due date + owner. Each card shows the
 * projected value for the current period against the target, an On Track / At Risk /
 * Behind badge, and whether the last 8 periods hit the target.
 *
 * Props: none (reads the timeline state)
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import PageHeader from '../../components/AppShell/PageHeader';
import Button from '../../components/Button/Button';
import Dialog from '../../components/Dialog/Dialog';
import Icon from '../../components/Icon/Icon';
import Sheet from '../../components/Sheet/Sheet';
import TextField from '../../components/TextField/TextField';
import SelectField from '../../components/SelectField/SelectField';
import Avatar from '../../components/Avatar/Avatar';
import { MetricListSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useAuth } from '../../context/AuthContext';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import { STATUS, endOfQuarter, goalProgress, suggestTarget } from '../../utils/goals';
import { formatValue } from '../../utils/metrics';
import { formatLong, formatShort, fromKey } from '../../utils/dates';
import { itemVariants, listVariants } from '../../utils/motion';
import '../summary/Summary.css';
import '../metrics/MetricEditor.css';
import '../settings/Settings.css';
import './Goals.css';

const FOCUS_OPTIONS = [
  'Acquiring new users',
  'Growing engagement',
  'Optimizing revenue',
  'Retaining users and customers',
  'Maintaining the current state',
];

const PERIODS = [
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
];

/* ---------- helpers ---------- */

const fmt = (metric, v) => formatValue(v, metric?.format);

/** Text field value ↔ stored target (percent metrics are typed as 68, stored as 0.68). */
const toInput = (metric, target) =>
  target == null ? '' : String(metric?.format === 'percent' ? +(target * 100).toFixed(1) : target);
const fromInput = (metric, text) => {
  const n = Number(String(text).replace(/[,%$\s]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return null;
  return metric?.format === 'percent' ? n / 100 : n;
};

/* ---------- focus ---------- */

function FocusCard({ project, onChange }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(project.focus);
  const [saving, setSaving] = useState(false);
  return (
    <>
      <div className="summary-card focus-link goal-focus">
        <Icon name="star" className="focus-link__icon" />
        <span className="focus-link__text">
          <span className="focus-link__title">Current Focus</span>
          <span className="focus-link__value">{project.focus}</span>
        </span>
        <Button
          variant="text"
          size="medium"
          onClick={() => {
            setChoice(project.focus);
            setOpen(true);
          }}
        >
          Change
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Change your team’s focus"
        description="The focus sets which goals and recommendations show first. Your team sees the change in Activity."
        actions={
          <>
            <Button variant="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={saving}
              onClick={async () => {
                setSaving(true);
                try {
                  await onChange(choice);
                  setOpen(false);
                } finally {
                  setSaving(false);
                }
              }}
            >
              Save Focus
            </Button>
          </>
        }
      >
        <fieldset className="goal-focus__options">
          <legend className="visually-hidden">Focus</legend>
          {FOCUS_OPTIONS.map((f) => (
            <label key={f} className={`chip goal-chip ${choice === f ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="focus"
                value={f}
                checked={choice === f}
                onChange={() => setChoice(f)}
                className="visually-hidden"
              />
              {f}
            </label>
          ))}
        </fieldset>
      </Dialog>
    </>
  );
}

/* ---------- goal card ---------- */

function GoalCard({ goal, metric, owner, onEdit }) {
  const p = goalProgress(goal, metric);
  const s = STATUS[p.status];
  const per = goal.period === 'month' ? 'month' : 'week';
  const hits = p.history.filter((h) => h.hit).length;
  return (
    <article className="summary-card goal" aria-labelledby={`goal-${goal.id}`}>
      <div className="goal__head">
        <Icon name={metric?.icon ?? 'bullseye'} className="goal__icon" />
        <h3 id={`goal-${goal.id}`} className="goal__name">
          {metric ? (
            <Link to={`/metrics/${metric.id}`} className="goal__link">
              {metric.name}
            </Link>
          ) : (
            'Deleted metric'
          )}
        </h3>
        <span className={`goal-badge goal-badge--${s.tone}`}>{s.label}</span>
      </div>

      <p className="goal__target">
        Target <strong>{fmt(metric, goal.target)}</strong> per {per} · due{' '}
        {formatShort(fromKey(goal.due))}
      </p>

      {p.status === 'waiting' ? (
        <p className="goal__note">
          Progress shows up once {metric?.name ?? 'this metric'} has data for this {per}.
        </p>
      ) : (
        <>
          <p className="goal__value">
            <span className="goal__big">{fmt(metric, p.projected)}</span>
            <span className="goal__sub">
              {metric.agg === 'sum' ? `projected this ${per}` : `this ${per} so far`} ·{' '}
              {Math.round(p.ratio * 100)}% of target
            </span>
          </p>
          <div
            className="goal-bar"
            role="progressbar"
            aria-label={`${metric.name} progress toward target`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round(p.ratio * 100))}
            aria-valuetext={`${fmt(metric, p.projected)} of ${fmt(metric, goal.target)}`}
          >
            <motion.span
              className={`goal-bar__fill goal-bar__fill--${s.tone}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: Math.min(1, p.ratio) }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          {p.history.length > 0 && (
            <div className="goal__history">
              <ol className="goal-dots" aria-label={`Last ${p.history.length} ${per}s`}>
                {p.history.map((h) => (
                  <li
                    key={h.start.toISOString()}
                    className={`goal-dot ${h.hit ? 'is-hit' : ''}`}
                    title={`${formatLong(h.start)}: ${fmt(metric, h.value)}`}
                  >
                    <span className="visually-hidden">
                      {per === 'week' ? 'Week of ' : ''}
                      {formatShort(h.start)}: {h.hit ? 'hit' : 'missed'}
                    </span>
                  </li>
                ))}
              </ol>
              <span className="goal__sub">
                Hit {hits} of the last {p.history.length} {per}s
              </span>
            </div>
          )}
        </>
      )}

      <div className="goal__foot">
        <span className="goal__owner">
          {owner && <Avatar name={owner.firstName} size={24} />}
          {owner ? `${owner.firstName} ${owner.lastName}` : 'No owner'}
        </span>
        <Button
          variant="text"
          size="medium"
          onClick={onEdit}
          aria-label={`Edit ${metric?.name ?? ''} goal`}
        >
          Edit
        </Button>
      </div>
    </article>
  );
}

/* ---------- editor ---------- */

function GoalSheet({ goal, state, people, onClose, onSave, onDelete }) {
  const isNew = !goal;
  const taken = new Set(
    (state.goals ?? []).filter((g) => g.id !== goal?.id).map((g) => g.metricId),
  );
  const metricOptions = state.metrics
    .filter((m) => !taken.has(m.id))
    .map((m) => ({ value: m.id, label: m.name }));
  const [metricId, setMetricId] = useState(goal?.metricId ?? '');
  const metric = state.metrics.find((m) => m.id === metricId);
  const [period, setPeriod] = useState(goal?.period ?? 'week');
  const [target, setTarget] = useState(toInput(metric, goal?.target));
  const [due, setDue] = useState(goal?.due ?? endOfQuarter());
  const [owner, setOwner] = useState(goal?.owner ?? people[0]?.value ?? '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const suggestion = useMemo(() => suggestTarget(metric, { period }), [metric, period]);
  const unit = metric?.format === 'percent' ? '%' : metric?.format === 'currency' ? '$' : '';

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!metric) errs.metric = 'Choose the metric this goal tracks.';
    const value = fromInput(metric, target);
    if (!value) errs.target = 'Enter a target greater than 0.';
    if (!due) errs.due = 'Choose a due date.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector('dialog [aria-invalid="true"]')?.focus());
      return;
    }
    setSaving(true);
    try {
      await onSave(
        {
          id: goal?.id ?? `g_${Date.now().toString(36)}`,
          metricId,
          period,
          target: value,
          due,
          owner,
        },
        metric,
      );
    } catch {
      setSaving(false);
    }
  }

  return (
    <Sheet
      title={isNew ? 'New Goal' : `${metric?.name ?? 'Goal'} Goal`}
      onClose={onClose}
      footer={
        <div className="editor-footer goal-sheet__footer">
          <Button type="submit" form="goal-form" block loading={saving}>
            {isNew ? 'Create Goal' : 'Save Changes'}
          </Button>
          {!isNew && (
            <Button
              variant="text"
              block
              leadingIcon="trash"
              className="button--danger"
              onClick={() => setConfirm(true)}
            >
              Delete Goal
            </Button>
          )}
        </div>
      }
    >
      <form id="goal-form" className="settings-form goal-form" onSubmit={submit} noValidate>
        <p className="settings-intro">
          Goals turn your focus into a number. Pick the metric that moves when the focus is working,
          and a target your team can check every Monday.
        </p>
        <SelectField
          label="Metric"
          name="metric"
          value={metricId}
          onChange={(v) => {
            setMetricId(v);
            setTarget('');
            setErrors((er) => ({ ...er, metric: undefined }));
          }}
          options={metricOptions}
          leading={<Icon name={metric?.icon ?? 'bullseye'} />}
          error={errors.metric}
        />
        <fieldset className="chip-group">
          <legend className="editor-subtitle">Period</legend>
          <div className="chip-group__chips">
            {PERIODS.map((o) => (
              <label key={o.id} className={`chip ${period === o.id ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="period"
                  value={o.id}
                  checked={period === o.id}
                  onChange={() => setPeriod(o.id)}
                  className="visually-hidden"
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <TextField
          label={`Target per ${period}${unit ? ` (${unit})` : ''}`}
          name="target"
          inputMode="decimal"
          autoComplete="off"
          value={target}
          onChange={(e) => {
            setTarget(e.target.value);
            setErrors((er) => ({ ...er, target: undefined }));
          }}
          error={errors.target}
          hint={
            metric?.agg === 'avg' && metric?.format !== 'percent'
              ? 'Daily average across the period.'
              : undefined
          }
        />
        {suggestion != null && (
          <div className="goal-suggest">
            <Icon name="wand" className="goal-suggest__icon" />
            <p>
              The last 4 {period}s averaged about <strong>{fmt(metric, suggestion / 1.1)}</strong>.
              A 10% lift is <strong>{fmt(metric, suggestion)}</strong>.
            </p>
            <Button
              variant="tonal"
              size="medium"
              onClick={() => {
                setTarget(toInput(metric, suggestion));
                setErrors((er) => ({ ...er, target: undefined }));
              }}
            >
              Use {fmt(metric, suggestion)}
            </Button>
          </div>
        )}
        <TextField
          label="Due Date"
          name="due"
          type="date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          error={errors.due}
          hint="Defaults to the end of this quarter."
        />
        <SelectField
          label="Owner"
          name="owner"
          value={owner}
          onChange={setOwner}
          options={people}
          leading={<Avatar name={people.find((p) => p.value === owner)?.label ?? '?'} size={24} />}
        />
      </form>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Delete the ${metric?.name ?? ''} goal?`}
        description="The metric and its data stay. Only the target and its history go away."
        actions={
          <>
            <Button variant="text" onClick={() => setConfirm(false)}>
              Keep Goal
            </Button>
            <Button className="button--danger" onClick={onDelete}>
              Delete Goal
            </Button>
          </>
        }
      />
    </Sheet>
  );
}

/* ---------- page ---------- */

export default function Goals() {
  useDocumentTitle('Goals');
  const { user } = useAuth();
  const { state, loading, switching, act } = useTimeline();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | goal

  if (loading || switching || !state) {
    return (
      <>
        <PageHeader title="Goals" />
        <MetricListSkeleton cards={2} rows={0} />
      </>
    );
  }

  const goals = state.goals ?? [];
  const people = [user, ...state.team.filter((m) => !m.invited)]
    .filter(Boolean)
    .map((p) => ({ value: p.id, label: `${p.firstName} ${p.lastName}`, person: p }));
  const findPerson = (id) => people.find((p) => p.value === id)?.person;
  const metricOf = (g) => state.metrics.find((m) => m.id === g.metricId);
  const counts = goals.reduce((c, g) => {
    const s = goalProgress(g, metricOf(g)).status;
    c[s] = (c[s] ?? 0) + 1;
    return c;
  }, {});
  const anyData = state.metrics.some((m) => m.status === 'ok');

  return (
    <>
      <PageHeader
        title="Goals"
        actions={
          <Button size="medium" leadingIcon="add" onClick={() => setEditing('new')}>
            New Goal
          </Button>
        }
      />
      <div className="page-stack">
        <section className="list-section" aria-labelledby="focus-title">
          <h2 id="focus-title" className="list-section__title">
            Team Focus
          </h2>
          <FocusCard
            key={state.project.focus}
            project={state.project}
            onChange={async (focus) => {
              await act(storage.updateProject, { focus });
              toast.success(`Team focus set to ${focus.toLowerCase()}.`);
            }}
          />
        </section>

        <section className="list-section" aria-labelledby="goals-title">
          <div className="list-section__head">
            <div>
              <h2 id="goals-title" className="list-section__title">
                This Quarter’s Goals
              </h2>
              {goals.length > 0 && (
                <p className="list-section__desc">
                  {[
                    counts.on && `${counts.on} on track`,
                    counts.risk && `${counts.risk} at risk`,
                    counts.behind && `${counts.behind} behind`,
                    counts.waiting && `${counts.waiting} waiting for data`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
          </div>
          {goals.length === 0 ? (
            <div className="summary-card goal-empty">
              <Icon name="bullseye" size={24} className="goal-empty__icon" />
              <p className="goal-empty__title">No goals yet</p>
              <p className="list-section__desc">
                {anyData
                  ? `Set a target for the metric that shows ${state.project.focus.toLowerCase()} is working.`
                  : 'You can set goals now. Progress fills in once your metrics have data.'}
              </p>
              <Button
                variant="tonal"
                size="medium"
                leadingIcon="add"
                onClick={() => setEditing('new')}
              >
                Set Your First Goal
              </Button>
            </div>
          ) : (
            <motion.ul
              className="goal-grid"
              role="list"
              variants={listVariants}
              initial="hidden"
              animate="show"
            >
              {goals.map((g) => (
                <motion.li key={g.id} variants={itemVariants}>
                  <GoalCard
                    goal={g}
                    metric={metricOf(g)}
                    owner={findPerson(g.owner)}
                    onEdit={() => setEditing(g)}
                  />
                </motion.li>
              ))}
            </motion.ul>
          )}
        </section>
      </div>

      {editing && (
        <GoalSheet
          goal={editing === 'new' ? null : editing}
          state={state}
          people={people}
          onClose={() => setEditing(null)}
          onSave={async (g, metric) => {
            const per = g.period === 'month' ? 'month' : 'week';
            await act(
              storage.saveGoal,
              g,
              `You set a goal: ${metric.name} at ${fmt(metric, g.target)} per ${per}.`,
            );
            toast.success(editing === 'new' ? `Goal set for ${metric.name}.` : 'Goal saved.');
            setEditing(null);
          }}
          onDelete={async () => {
            await act(storage.deleteGoal, editing.id);
            toast.success('Goal deleted.');
            setEditing(null);
          }}
        />
      )}
    </>
  );
}
