/**
 * Profile: the signed-in person's details and password.
 * Figma: "profile" (803:55299 avatar menu: Edit Profile, Change Password; mobile profile
 * sheets 811:101605, 811:101788). The desktop profile form isn't drawn; this uses the
 * settings card layout with the standard text fields.
 *
 * Props: none
 */
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import PageHeader from '../../components/AppShell/PageHeader';
import TextField from '../../components/TextField/TextField';
import SelectField from '../../components/SelectField/SelectField';
import Button from '../../components/Button/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useForm } from '../../hooks/useForm';
import {
  validateEmail,
  validateMatch,
  validateNewPassword,
  validatePassword,
  validateRequired,
} from '../../utils/validation';
import { fakeDelay } from '../../utils/delay';
import './Settings.css';

const POSITIONS = [
  'Product Manager',
  'Engineer',
  'Designer',
  'Data Analyst',
  'Marketing',
  'Leadership',
].map((p) => ({ value: p, label: p }));

const profileValidators = {
  firstName: (v) => validateRequired(v, 'First name'),
  lastName: (v) => validateRequired(v, 'Last name'),
  email: (v) => validateEmail(v),
};

const passwordValidators = {
  current: (v) => validatePassword(v),
  next: (v) => validateNewPassword(v),
  confirm: (v, all) => validateMatch(v, all.next),
};

function ProfileForm({ user }) {
  const { updateProfile } = useAuth();
  const toast = useToast();
  const { values, field, validateAll } = useForm(
    {
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      email: user.email ?? '',
      role: user.role ?? '',
    },
    profileValidators,
  );
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!validateAll()) return;
    setSaving(true);
    try {
      await updateProfile({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        role: values.role,
      });
      toast.success('Profile saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-card settings-form" onSubmit={submit} noValidate>
      <div className="settings-row">
        <TextField label="First Name" autoComplete="given-name" {...field('firstName')} />
        <TextField label="Last Name" autoComplete="family-name" {...field('lastName')} />
      </div>
      <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
      <SelectField label="Position" options={POSITIONS} {...field('role')} />
      <div>
        <Button type="submit" size="medium" loading={saving}>
          Save Profile
        </Button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const { field, validateAll, setValues } = useForm(
    { current: '', next: '', confirm: '' },
    passwordValidators,
  );
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!validateAll()) return;
    setSaving(true);
    try {
      await fakeDelay();
      setValues({ current: '', next: '', confirm: '' });
      toast.success('Password changed. Other devices were signed out.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-card settings-form" onSubmit={submit} noValidate>
      <TextField
        label="Current Password"
        type="password"
        revealable
        autoComplete="current-password"
        {...field('current')}
      />
      <TextField
        label="New Password"
        type="password"
        revealable
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        {...field('next')}
      />
      <TextField
        label="Confirm New Password"
        type="password"
        revealable
        autoComplete="new-password"
        {...field('confirm')}
      />
      <div>
        <Button type="submit" size="medium" variant="outline" loading={saving}>
          Change Password
        </Button>
      </div>
    </form>
  );
}

export default function Profile() {
  useDocumentTitle('Profile');
  const { user } = useAuth();
  const location = useLocation();
  // "Change Password" in the avatar menu lands here with focus on the password form.
  useEffect(() => {
    if (location.state?.focus !== 'password') return;
    const t = setTimeout(() => document.querySelector('[name="current"]')?.focus(), 350);
    return () => clearTimeout(t);
  }, [location.state]);
  return (
    <>
      <PageHeader title="Profile" back={{ to: '/settings', label: 'Back to Project Settings' }} />
      <div className="page-stack">
        <section className="list-section" aria-labelledby="profile-title">
          <h2 id="profile-title" className="list-section__title">
            Edit Profile
          </h2>
          {user && <ProfileForm key={user.id} user={user} />}
        </section>
        <section className="list-section" aria-labelledby="password-title">
          <h2 id="password-title" className="list-section__title">
            Change Password
          </h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
