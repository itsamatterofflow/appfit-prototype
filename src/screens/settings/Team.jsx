/**
 * Team: members and pending invites, plus the invite sheet.
 * Figma: "team members" (842:61001, 854:38993; mobile 807:64326): "Invites Sent" and "Active"
 * lists (avatar, ADMIN/VIEWER eyebrow, "Member Name (You)", "email • Role"); "Invite Team
 * Member" sheet with First Name, Last Name, Position, Role and "Send Invite".
 * Deviation: the sheet adds an Email field, since an invite can't be sent without one.
 *
 * Props: none (reads the timeline state)
 */
import { useState } from 'react';
import PageHeader from '../../components/AppShell/PageHeader';
import Avatar from '../../components/Avatar/Avatar';
import Button from '../../components/Button/Button';
import Dialog from '../../components/Dialog/Dialog';
import Sheet from '../../components/Sheet/Sheet';
import TextField from '../../components/TextField/TextField';
import SelectField from '../../components/SelectField/SelectField';
import { MetricListSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useAuth } from '../../context/AuthContext';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useForm } from '../../hooks/useForm';
import { validateEmail, validateRequired } from '../../utils/validation';
import { agoPhrase } from '../../utils/dates';
import * as storage from '../../utils/storage';
import './Settings.css';

const POSITIONS = [
  'Product Manager',
  'Engineer',
  'Designer',
  'Data Analyst',
  'Marketing',
  'Leadership',
].map((p) => ({ value: p, label: p }));

const ACCESS = [
  { value: 'Admin', label: 'Admin: can edit metrics, connectors and the team' },
  { value: 'Viewer', label: 'Viewer: can see everything, edits nothing' },
];

const validators = {
  firstName: (v) => validateRequired(v, 'First name').replace('your ', 'their '),
  lastName: (v) => validateRequired(v, 'Last name').replace('your ', 'their '),
  email: (v) => validateEmail(v).replace('your ', 'their '),
  position: (v) => (v ? '' : 'Choose their position.'),
  access: (v) => (v ? '' : 'Choose what they can do.'),
};

function InviteSheet({ team, onClose, onSent }) {
  const { values, field, validateAll, setErrors } = useForm(
    { firstName: '', lastName: '', email: '', position: '', access: 'Viewer' },
    validators,
  );
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!validateAll()) return;
    if (team.some((m) => m.email === values.email.trim().toLowerCase())) {
      setErrors((er) => ({ ...er, email: 'Someone on your team already uses this email.' }));
      return;
    }
    setSending(true);
    try {
      await onSent(values);
    } finally {
      setSending(false);
    }
  }

  return (
    <Sheet
      title="Invite Team Member"
      onClose={onClose}
      closeLabel="Done"
      footer={
        <Button type="submit" form="invite-form" block loading={sending}>
          Send Invite
        </Button>
      }
    >
      <form id="invite-form" className="settings-form" onSubmit={submit} noValidate>
        <p className="settings-intro">
          Invite team members below. They’ll receive an email with a link to create an AppFit
          account as part of your team.
        </p>
        <TextField label="First Name" autoComplete="off" {...field('firstName')} />
        <TextField label="Last Name" autoComplete="off" {...field('lastName')} />
        <TextField label="Work Email" type="email" autoComplete="off" {...field('email')} />
        <SelectField label="Position" options={POSITIONS} {...field('position')} />
        <SelectField label="Role" options={ACCESS} {...field('access')} />
      </form>
    </Sheet>
  );
}

function MemberRow({ member, you, canManage, onRemove, onResend }) {
  const name = `${member.firstName} ${member.lastName}`.trim();
  return (
    <li className="list-row">
      <Avatar name={member.firstName} />
      <span className="list-row__text">
        <span className="list-row__eyebrow">{member.access ?? 'Viewer'}</span>
        <span className="list-row__title">
          {name}
          {you && ' (You)'}
        </span>
        <span className="list-row__sub">
          {member.email} • {member.invited ? `Invited ${agoPhrase(member.invitedAt)}` : member.role}
        </span>
      </span>
      {canManage && !you && (
        <span className="member-actions">
          {member.invited && (
            <Button variant="text" size="medium" onClick={() => onResend(member)}>
              Resend
            </Button>
          )}
          <Button
            variant="text"
            size="medium"
            className="button--danger"
            onClick={() => onRemove(member)}
            aria-label={`${member.invited ? 'Cancel invite for' : 'Remove'} ${name}`}
          >
            {member.invited ? 'Cancel' : 'Remove'}
          </Button>
        </span>
      )}
    </li>
  );
}

export default function Team() {
  useDocumentTitle('Team Members');
  const { user } = useAuth();
  const { state, loading, switching, act } = useTimeline();
  const toast = useToast();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  if (loading || switching || !state) {
    return (
      <>
        <PageHeader title="Team Members" />
        <MetricListSkeleton cards={0} rows={4} />
      </>
    );
  }

  const me = { ...user, access: user?.access ?? 'Admin' };
  const canManage = me.access === 'Admin';
  const invites = state.team.filter((m) => m.invited);
  const active = [me, ...state.team.filter((m) => !m.invited)];

  async function remove() {
    setBusy(true);
    try {
      await act(storage.removeMember, removing.id);
      toast.success(
        removing.invited
          ? `Invite for ${removing.firstName} canceled.`
          : `${removing.firstName} was removed from the team.`,
      );
      setRemoving(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Team Members"
        back={{ to: '/settings', label: 'Back to Project Settings' }}
        actions={
          canManage && (
            <Button size="medium" leadingIcon="user-plus" onClick={() => setInviting(true)}>
              Invite
            </Button>
          )
        }
      />
      <div className="page-stack">
        {invites.length > 0 && (
          <section className="list-section" aria-labelledby="invites-title">
            <h2 id="invites-title" className="list-section__title">
              Invites Sent
            </h2>
            <ul className="list-card" role="list">
              {invites.map((m) => (
                <MemberRow
                  key={m.id}
                  member={m}
                  canManage={canManage}
                  onRemove={setRemoving}
                  onResend={async (mem) => {
                    await act(storage.resendInvite, mem.id);
                    toast.success(`Invite resent to ${mem.email}.`);
                  }}
                />
              ))}
            </ul>
          </section>
        )}
        <section className="list-section" aria-labelledby="active-title">
          <h2 id="active-title" className="list-section__title">
            Active
          </h2>
          <ul className="list-card" role="list">
            {active.map((m) => (
              <MemberRow
                key={m.id}
                member={m}
                you={m.id === me.id}
                canManage={canManage}
                onRemove={setRemoving}
              />
            ))}
          </ul>
          {active.length === 1 && (
            <p className="list-section__desc">
              It’s just you so far. Invite the people who own your metrics so they get the weekly
              summary too.
            </p>
          )}
        </section>
      </div>

      {inviting && (
        <InviteSheet
          team={[me, ...state.team]}
          onClose={() => setInviting(false)}
          onSent={async (v) => {
            await act(storage.inviteMember, v);
            toast.success(`Invite sent to ${v.email.trim()}.`);
            setInviting(false);
          }}
        />
      )}

      <Dialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={
          removing?.invited
            ? `Cancel ${removing?.firstName}’s invite?`
            : `Remove ${removing?.firstName}?`
        }
        description={
          removing?.invited
            ? 'The link in their email will stop working. You can invite them again later.'
            : 'They lose access to this project right away. Metrics they own move to you.'
        }
        actions={
          <>
            <Button variant="text" onClick={() => setRemoving(null)}>
              Keep
            </Button>
            <Button className="button--danger" loading={busy} onClick={remove}>
              {removing?.invited ? 'Cancel Invite' : 'Remove'}
            </Button>
          </>
        }
      />
    </>
  );
}
