/**
 * Settings: project settings.
 * Figma: "project settings" (834:58200): "Project Details" (Project Name field in a card),
 * "Connectors" list with a "+" button, "Weekly Data Reminders" with Push / Email switches.
 * Added in the same style: links to Team Members and Profile (Figma reaches those from the
 * avatar menu, 803:55299).
 *
 * Props: none (reads the timeline state)
 */
import { useState } from 'react';
import { Link } from 'react-router';
import PageHeader from '../../components/AppShell/PageHeader';
import TextField from '../../components/TextField/TextField';
import SourceBadge from '../../components/Connector/SourceBadge';
import Icon from '../../components/Icon/Icon';
import { MetricListSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import './Settings.css';

function ProjectName({ project }) {
  const { act } = useTimeline();
  const toast = useToast();
  const [name, setName] = useState(project.name);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    const next = name.trim();
    if (next === project.name) return;
    if (!next) {
      setError('Your project needs a name.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await act(storage.updateProject, { name: next });
      toast.success('Project name saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="settings-card"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <TextField
        label="Project Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={save}
        error={error}
        hint={saving ? 'Saving…' : 'Shown to everyone on your team.'}
        maxLength={40}
        autoComplete="organization"
      />
    </form>
  );
}

function Reminder({ id, label, description, checked, onChange }) {
  return (
    <li className="list-row">
      <span className="list-row__text">
        <label htmlFor={id} className="list-row__title">
          {label}
        </label>
        <span className="list-row__sub" id={`${id}-desc`}>
          {description}
        </span>
      </span>
      <span className="switch">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-describedby={`${id}-desc`}
        />
        <span className="switch__track" aria-hidden="true" />
      </span>
    </li>
  );
}

export default function Settings() {
  useDocumentTitle('Project Settings');
  const { state, loading, switching, act } = useTimeline();
  const toast = useToast();

  if (loading || switching || !state) {
    return (
      <>
        <PageHeader title="Project Settings" />
        <MetricListSkeleton cards={0} rows={4} />
      </>
    );
  }

  const { project } = state;
  const reminders = project.reminders ?? { push: true, email: true };
  const setReminder = async (key, value) => {
    await act(storage.updateProject, { reminders: { ...reminders, [key]: value } });
    toast.success(
      `${key === 'push' ? 'Push notifications' : 'Email reminders'} turned ${value ? 'on' : 'off'}.`,
    );
  };
  const connected = state.connectors.filter((c) => c.status === 'connected');
  const members = state.team.length + 1;

  return (
    <>
      <PageHeader title="Project Settings" />
      <div className="page-stack">
        <section className="list-section" aria-labelledby="details-title">
          <h2 id="details-title" className="list-section__title">
            Project Details
          </h2>
          <ProjectName key={state.timeline} project={project} />
        </section>

        <section className="list-section" aria-labelledby="conn-title">
          <div className="list-section__head">
            <h2 id="conn-title" className="list-section__title">
              Connectors
            </h2>
            <Link to="/connectors" className="list-section__add" aria-label="Add a connector">
              <Icon name="circle-plus" />
            </Link>
          </div>
          {connected.length === 0 ? (
            <p className="list-section__desc">
              No data sources connected. <Link to="/connectors">Add a connector</Link> to start
              tracking.
            </p>
          ) : (
            <ul className="list-card" role="list">
              {connected.map((c) => (
                <li key={c.id}>
                  <Link to={`/connectors?connect=${c.id}`} className="list-row">
                    <SourceBadge id={c.id} name={c.name} />
                    <span className="list-row__text">
                      <span className="list-row__title">{c.name} Destination</span>
                    </span>
                    <Icon name="chevron-right" className="list-row__chev" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="list-section" aria-labelledby="rem-title">
          <h2 id="rem-title" className="list-section__title">
            Weekly Data Reminders
          </h2>
          <ul className="list-card" role="list">
            <Reminder
              id="rem-push"
              label="Push Notifications"
              description="Monday 9am: last week’s numbers for your focused metrics."
              checked={reminders.push}
              onChange={(v) => setReminder('push', v)}
            />
            <Reminder
              id="rem-email"
              label="Email"
              description="Monday 9am digest, sent to everyone on the team."
              checked={reminders.email}
              onChange={(v) => setReminder('email', v)}
            />
          </ul>
        </section>

        <section className="list-section" aria-labelledby="more-title">
          <h2 id="more-title" className="list-section__title">
            People
          </h2>
          <ul className="list-card" role="list">
            <li>
              <Link to="/settings/team" className="list-row">
                <Icon name="users" className="settings-icon" />
                <span className="list-row__text">
                  <span className="list-row__title">Team Members</span>
                  <span className="list-row__sub">
                    {members} {members === 1 ? 'person' : 'people'} on {project.team}
                  </span>
                </span>
                <Icon name="chevron-right" className="list-row__chev" />
              </Link>
            </li>
            <li>
              <Link to="/settings/profile" className="list-row">
                <Icon name="user" className="settings-icon" />
                <span className="list-row__text">
                  <span className="list-row__title">Your Profile</span>
                  <span className="list-row__sub">Name, email and password</span>
                </span>
                <Icon name="chevron-right" className="list-row__chev" />
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
