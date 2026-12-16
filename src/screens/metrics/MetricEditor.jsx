/**
 * MetricEditor: create a team metric, or edit any metric's settings, in a side sheet.
 * Figma (page "Editing & Creating Metrics"):
 * - "new metric - connector - start / incomplete / complete" (915:256744, 915:257898, 915:258513)
 * - "new metric - computed - incomplete / complete" (915:259178, 915:259705)
 * - "standard metric - settings - connector/computed" (915:201132, 915:204258)
 * - "team metric - settings - connector/computed" (915:208025, 915:209858)
 * - mobile "new metric" sheets (915:126261 …)
 *
 * The sheet opens over the page it came from: the Metrics list for /metrics/new, the metric's
 * details for /metrics/:metricId/edit.
 *
 * Sections: Metric Details (name, owner, category, type), Value Format chips, Data Source
 * (Connector | Computed). Connector builds a sentence: "The [measure] that [event] was
 * performed [where property is value]". Computed combines two metrics with + − × ÷.
 *
 * Route params: metricId (edit). Props: none.
 */
import { useId, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Sheet from '../../components/Sheet/Sheet';
import TextField from '../../components/TextField/TextField';
import SelectField from '../../components/SelectField/SelectField';
import Button from '../../components/Button/Button';
import Banner from '../../components/Banner/Banner';
import Dialog from '../../components/Dialog/Dialog';
import Icon from '../../components/Icon/Icon';
import Avatar from '../../components/Avatar/Avatar';
import MetricList from './MetricList';
import MetricDetails from './MetricDetails';
import NotFound from '../NotFound';
import { useAuth } from '../../context/AuthContext';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import { combineSeries } from '../../utils/metrics';
import {
  CATEGORIES,
  EVENTS,
  FILTER_PROPERTIES,
  MEASURES,
  METRIC_TYPES,
  OPERATORS,
  VALUE_FORMATS,
} from '../../seed/catalog';
import './MetricEditor.css';

const OP_WORDS = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by' };

function initialValues(metric, user, state) {
  const connector = state?.connectors?.find((c) => c.status === 'connected');
  return {
    name: metric?.name ?? '',
    owner: metric?.owner ?? user?.id ?? '',
    category: metric?.category && metric.category !== 'Team' ? metric.category : '',
    type: metric?.type ?? (metric?.team ? 'north-star' : ''),
    format: metric?.format ?? 'count',
    source: metric?.source ?? 'connector',
    connector: metric?.connector ?? connector?.id ?? '',
    measure:
      metric?.calc && MEASURES.some((m) => m.id === metric.calc) ? metric.calc : MEASURES[0].id,
    event: metric?.status === 'unmapped' ? '' : (metric?.event ?? ''),
    filter: metric?.filter ?? null,
    metricA: metric?.inputs?.[0] ?? '',
    op: metric?.op ?? '/',
    metricB: metric?.inputs?.[1] ?? '',
  };
}

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Give this metric a name your team will recognize.';
  if (v.source === 'connector') {
    if (!v.connector) e.connector = 'Choose a connector.';
    if (!v.event) e.event = 'Choose the event that tracks this metric.';
    if (v.filter && !v.filter.value.trim())
      e.filter = 'Enter a value to filter by, or remove the filter.';
  } else {
    if (!v.metricA) e.metricA = 'Choose the first metric.';
    if (!v.metricB) e.metricB = 'Choose the second metric.';
    if (v.metricA && v.metricA === v.metricB) e.metricB = 'Choose two different metrics.';
  }
  return e;
}

/** Radio chips: Figma "Value Format" (Whole Number / Percentage / Currency). */
function ChipGroup({ label, value, onChange, options }) {
  const id = useId();
  return (
    <fieldset className="chip-group">
      <legend id={id} className="editor-subtitle">
        {label}
      </legend>
      <div className="chip-group__chips">
        {options.map((o) => (
          <label key={o.id} className={`chip ${value === o.id ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name={id}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="visually-hidden"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Segmented control: Figma "Data Source" Connector | Computed. */
function Segmented({ label, value, onChange, options }) {
  const id = useId();
  return (
    <fieldset className="segmented">
      <legend className="visually-hidden">{label}</legend>
      {options.map((o) => (
        <label key={o.id} className={`segmented__option ${value === o.id ? 'is-selected' : ''}`}>
          <input
            type="radio"
            name={id}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            className="visually-hidden"
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

/** Small inline dropdown used inside the sentence builder (Figma "filter", 864:72952). */
function InlineSelect({ label, value, onChange, options, placeholder, invalid, describedBy }) {
  return (
    <span className={`inline-select ${invalid ? 'is-error' : ''} ${value ? '' : 'is-empty'}`}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="caret-down" size={12} />
    </span>
  );
}

export default function MetricEditor() {
  const { metricId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { state, loading, switching, act } = useTimeline();
  const metric = metricId ? state?.metrics?.find((m) => m.id === metricId) : null;
  const isNew = !metricId;
  const isTeam = isNew || metric?.team;
  useDocumentTitle(isNew ? 'New Metric' : `Edit ${metric?.name ?? 'Metric'}`);

  const ready = !loading && !switching && state;
  const background = isNew ? <MetricList /> : <MetricDetails />;
  const backTo = isNew ? '/metrics' : `/metrics/${metricId}`;

  if (ready && !isNew && !metric) return <NotFound title="Metric not found" />;

  return (
    <>
      {background}
      {ready && (
        <EditorSheet
          // Re-mount when the timeline changes so the form starts from the new state.
          key={`${state.timeline}-${metricId ?? 'new'}`}
          metric={metric}
          isNew={isNew}
          isTeam={isTeam}
          state={state}
          user={user}
          onClose={() => navigate(backTo)}
          onSaved={async (record, message) => {
            await act(storage.saveMetric, record);
            toast.success(message);
            navigate(isNew ? '/metrics' : `/metrics/${record.id}`);
          }}
          onDeleted={async () => {
            await act(storage.deleteMetric, metric.id);
            toast.success(`${metric.name} was deleted.`);
            navigate('/metrics');
          }}
        />
      )}
    </>
  );
}

function EditorSheet({ metric, isNew, isTeam, state, user, onClose, onSaved, onDeleted }) {
  const [values, setValues] = useState(() => initialValues(metric, user, state));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef(null);
  const sentenceErrorId = useId();

  const set = (key) => (value) => {
    const next = { ...values, [key]: value };
    setValues(next);
    // Once the person has tried to submit, keep the errors in step with what they fix.
    if (submitted) setErrors(validate(next));
  };

  const owners = useMemo(() => {
    const people = [user, ...(state.team ?? [])].filter(Boolean);
    return people.map((p) => ({
      value: p.id,
      label: `${p.firstName} ${p.lastName}${p.id === user?.id ? ' (you)' : ''}`,
      name: p.firstName,
    }));
  }, [user, state.team]);

  const connectors = (state.connectors ?? []).filter((c) => c.status === 'connected');
  const otherMetrics = state.metrics
    .filter((m) => m.id !== metric?.id)
    .map((m) => ({ value: m.id, label: m.name }));
  const owner = owners.find((o) => o.value === values.owner);
  const category = CATEGORIES.find((c) => c.id === values.category);
  const measure = MEASURES.find((m) => m.id === values.measure);
  const who = values.measure.endsWith(' who');

  const title = isNew
    ? values.name.trim() || `${state.project?.team ?? 'Team'}'s New Metric`
    : metric.name;

  async function submit(e) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() =>
        formRef.current?.closest('dialog')?.querySelector('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setSaving(true);
    try {
      const record = buildRecord();
      await onSaved(
        record,
        isNew
          ? `${record.name} was created. ${record.status === 'ok' ? '' : 'Data will show up within the hour.'}`.trim()
          : `${record.name} was saved.`,
      );
    } catch {
      setSaving(false);
    }
  }

  function buildRecord() {
    const v = values;
    const base = {
      id: metric?.id ?? `custom-${Date.now().toString(36)}`,
      name: v.name.trim(),
      owner: v.owner,
      category: isTeam && !v.category ? 'Team' : v.category || metric?.category,
      type: v.type || null,
      format: v.format,
      source: v.source,
      icon: metric?.icon ?? category?.icon ?? 'wave-pulse',
      team: Boolean(isTeam),
    };
    if (v.source === 'computed') {
      const a = state.metrics.find((m) => m.id === v.metricA);
      const b = state.metrics.find((m) => m.id === v.metricB);
      const series = combineSeries(a?.series, b?.series, v.op);
      return {
        ...base,
        inputs: [v.metricA, v.metricB],
        op: v.op,
        agg: 'avg',
        description: `${a.name} ${OP_WORDS[v.op]} ${b.name}.`,
        event: null,
        calc: null,
        series,
        status: series.length ? 'ok' : 'collecting',
        error: null,
      };
    }
    const unchanged =
      metric && metric.status === 'ok' && metric.event === v.event && metric.calc === v.measure;
    const where = v.filter
      ? ` where ${v.filter.property} ${v.filter.operator} ${v.filter.value.trim()}`
      : '';
    return {
      ...base,
      connector: v.connector,
      calc: v.measure,
      event: v.event,
      filter: v.filter,
      agg: metric?.agg ?? (who ? 'avg' : 'sum'),
      description: who
        ? `The ${v.measure} performed ${v.event}${where}.`
        : `The ${v.measure} that ${v.event} was performed${where}.`,
      inputs: null,
      op: null,
      // A new or re-mapped event starts collecting; an untouched live metric keeps its data.
      ...(unchanged ? {} : { status: 'collecting', series: [], error: null }),
    };
  }

  async function remove() {
    setDeleting(true);
    try {
      await onDeleted();
    } catch {
      setDeleting(false);
    }
  }

  const sentenceError = errors.event || errors.filter;

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <div className="editor-footer">
          <Button type="submit" form="metric-form" block loading={saving}>
            {isNew ? 'Create Metric' : 'Save Changes'}
          </Button>
          {!isNew && isTeam && (
            <Button
              variant="text"
              block
              leadingIcon="trash"
              className="button--danger"
              onClick={() => setConfirmDelete(true)}
            >
              Delete Metric
            </Button>
          )}
        </div>
      }
    >
      <form id="metric-form" ref={formRef} className="editor" onSubmit={submit} noValidate>
        <section className="editor-section" aria-labelledby="ed-details">
          <h3 id="ed-details" className="editor-heading">
            Metric Details
          </h3>
          <TextField
            label="Display Name"
            name="name"
            value={values.name}
            onChange={(e) => set('name')(e.target.value)}
            error={errors.name}
            hint={isNew ? 'Shown on cards, charts and the weekly summary.' : undefined}
            maxLength={60}
            autoComplete="off"
          />
          <SelectField
            label="Metric Owner"
            value={values.owner}
            onChange={set('owner')}
            options={owners}
            leading={owner && <Avatar name={owner.name} size={24} />}
          />
          <SelectField
            label="Metric Category"
            value={values.category}
            onChange={set('category')}
            options={CATEGORIES.map((c) => ({ value: c.id, label: c.id }))}
            leading={<Icon name={category?.icon ?? 'chart-line'} />}
          />
          <SelectField
            label="Metric Type"
            value={values.type}
            onChange={set('type')}
            options={METRIC_TYPES.map((t) => ({ value: t.id, label: t.label }))}
            leading={<Icon name="code-branch" />}
          />
          <ChipGroup
            label="Value Format"
            value={values.format}
            onChange={set('format')}
            options={VALUE_FORMATS}
          />
        </section>

        <section className="editor-section editor-section--divided" aria-labelledby="ed-source">
          <h3 id="ed-source" className="editor-heading">
            Data Source
          </h3>
          <Segmented
            label="Data source"
            value={values.source}
            onChange={set('source')}
            options={[
              { id: 'connector', label: 'Connector' },
              { id: 'computed', label: 'Computed' },
            ]}
          />

          {values.source === 'connector' ? (
            <>
              {connectors.length === 0 ? (
                <div className="editor-stack">
                  <Banner tone="info">
                    Connect Amplitude or Segment first, then come back to pick the event.
                  </Banner>
                  <Button
                    as={Link}
                    to="/connectors"
                    variant="tonal"
                    block
                    leadingIcon="code-branch"
                  >
                    Add a Connector
                  </Button>
                </div>
              ) : (
                <>
                  <SelectField
                    label="Connector"
                    value={values.connector}
                    onChange={set('connector')}
                    options={connectors.map((c) => ({
                      value: c.id,
                      label: `${c.name} Destination`,
                    }))}
                    leading={<Icon name="wave-pulse" />}
                    error={errors.connector}
                  />
                  <div className="editor-stack">
                    <h4 className="editor-subheading">Add an event that tracks this metric</h4>
                    <p className="editor-note">
                      Data will show up once the event is triggered in your app.
                    </p>
                  </div>
                  <p className="sentence">
                    <span>The</span>
                    <InlineSelect
                      label="Measure"
                      value={values.measure}
                      onChange={set('measure')}
                      options={MEASURES.map((m) => ({ value: m.id, label: m.label }))}
                    />
                    <span>{who ? 'who performed' : 'that'}</span>
                    <InlineSelect
                      label="Event"
                      value={values.event}
                      onChange={set('event')}
                      placeholder="event_name"
                      options={EVENTS.map((ev) => ({ value: ev, label: ev }))}
                      invalid={Boolean(errors.event)}
                      describedBy={errors.event ? sentenceErrorId : undefined}
                    />
                    {!who && <span>was performed</span>}
                    {values.filter ? (
                      <>
                        <span>where</span>
                        <InlineSelect
                          label="Filter property"
                          value={values.filter.property}
                          onChange={(p) => set('filter')({ ...values.filter, property: p })}
                          options={FILTER_PROPERTIES.map((p) => ({ value: p, label: p }))}
                        />
                        <InlineSelect
                          label="Filter operator"
                          value={values.filter.operator}
                          onChange={(o) => set('filter')({ ...values.filter, operator: o })}
                          options={[
                            { value: 'is', label: 'is' },
                            { value: 'is not', label: 'is not' },
                          ]}
                        />
                        <input
                          className={`inline-input ${errors.filter ? 'is-error' : ''}`}
                          aria-label="Filter value"
                          placeholder="iOS"
                          value={values.filter.value}
                          onChange={(e) =>
                            set('filter')({ ...values.filter, value: e.target.value })
                          }
                          aria-invalid={errors.filter ? true : undefined}
                          aria-describedby={errors.filter ? sentenceErrorId : undefined}
                        />
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => set('filter')(null)}
                          aria-label="Remove filter"
                        >
                          <Icon name="xmark" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="visually-hidden">.</span>
                        <button
                          type="button"
                          className="inline-add"
                          onClick={() =>
                            set('filter')({ property: 'platform', operator: 'is', value: '' })
                          }
                        >
                          Add Filter
                        </button>
                      </>
                    )}
                  </p>
                  {sentenceError && (
                    <p id={sentenceErrorId} className="editor-error">
                      <Icon name="triangle-exclamation" size={12} />
                      {sentenceError}
                    </p>
                  )}
                  {measure && values.event && (
                    <p className="editor-note">
                      Amplitude will send the {measure.label} of <code>{values.event}</code> each
                      day.
                    </p>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <div className="editor-stack">
                <h4 className="editor-subheading">Choose two metrics to combine</h4>
                <p className="editor-note">
                  Computed metrics update whenever either input gets new data.
                </p>
              </div>
              <div className="computed">
                <SelectField
                  label="Metric 1"
                  value={values.metricA}
                  onChange={set('metricA')}
                  options={otherMetrics}
                  placeholder="Select Metric 1"
                  error={errors.metricA}
                />
                <fieldset className="operators">
                  <legend className="visually-hidden">Operation</legend>
                  {OPERATORS.map((o) => (
                    <label
                      key={o.id}
                      className={`operator ${values.op === o.id ? 'is-selected' : ''}`}
                      title={o.label}
                    >
                      <input
                        type="radio"
                        name="op"
                        value={o.id}
                        checked={values.op === o.id}
                        onChange={() => set('op')(o.id)}
                        className="visually-hidden"
                      />
                      <Icon name={o.icon} label={o.label} />
                    </label>
                  ))}
                </fieldset>
                <SelectField
                  label="Metric 2"
                  value={values.metricB}
                  onChange={set('metricB')}
                  options={otherMetrics}
                  placeholder="Select Metric 2"
                  error={errors.metricB}
                />
              </div>
            </>
          )}
        </section>
      </form>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${metric?.name}?`}
        description="Its history and any goals that use it will be removed for everyone on your team. This can't be undone."
        actions={
          <>
            <Button variant="text" onClick={() => setConfirmDelete(false)}>
              Keep Metric
            </Button>
            <Button className="button--danger" loading={deleting} onClick={remove}>
              Delete Metric
            </Button>
          </>
        }
      />
    </Sheet>
  );
}
