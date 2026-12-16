/**
 * Onboarding: "Tell Us About Your Product" (step 1 of 2).
 * Figma: "desktop - onboarding" (417:125181), chosen from the three onboarding drafts: back
 * arrow + logo nav, white card, Company Name, then pill chips for company age, industry,
 * platforms, primary focus and a focus metric, "Continue", "Need help? Contact us."
 * Placeholder chip "Seed ROund" is replaced with real funding stages.
 *
 * Answers save to the project (focus drives Summary's "Current Focus"; the metric becomes
 * the focused metric). Next: /onboarding/connect.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
import TextField from '../../components/TextField/TextField';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import './Onboarding.css';

const AGES = ['Pre-seed', 'Seed', 'Series A', 'Series B+', 'Public'];
const INDUSTRIES = ['Gaming', 'Finance', 'SaaS', 'Ecommerce', 'Other'];
const PLATFORMS = ['Web', 'iOS', 'Android', 'Desktop', 'Other'];
// Chip label → how the focus reads elsewhere ("Current Focus: Acquiring new users").
const FOCUSES = [
  ['Acquire more users', 'Acquiring new users'],
  ['Create more engagement with the product', 'Growing engagement'],
  ['Optimize revenue', 'Optimizing revenue'],
  ['Retain users and customers', 'Retaining users and customers'],
  ['Maintain the current state', 'Maintaining the current state'],
];
const FOCUS_METRICS = [
  ['Installs', 'new-installs'],
  ['Sign Ups', 'new-accounts'],
  ['New Trials', 'new-trials'],
];

/** One question with pill chips. multiple → checkboxes, else radios. */
function ChipQuestion({ id, label, options, value, onChange, multiple = false, error }) {
  const selected = (v) => (multiple ? value.includes(v) : value === v);
  const toggle = (v) =>
    onChange(multiple ? (value.includes(v) ? value.filter((x) => x !== v) : [...value, v]) : v);
  return (
    <fieldset
      className="ob-question"
      aria-describedby={error ? `${id}-error` : undefined}
      aria-invalid={error ? true : undefined}
    >
      <legend className="ob-question__label">{label}</legend>
      <div className="ob-chips">
        {options.map(([text, v]) => (
          <label key={v} className={`chip ob-chip ${selected(v) ? 'is-selected' : ''}`}>
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={id}
              value={v}
              checked={selected(v)}
              onChange={() => toggle(v)}
              className="visually-hidden"
            />
            {text}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="ob-error">
          <Icon name="triangle-exclamation" size={12} />
          {error}
        </p>
      )}
    </fieldset>
  );
}

const pairs = (list) => list.map((x) => [x, x]);

export default function Onboarding() {
  useDocumentTitle('Tell us about your product');
  const { act } = useTimeline();
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    company: '',
    age: '',
    industry: '',
    platforms: [],
    focus: '',
    focusMetric: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!values.company.trim()) errs.company = 'Enter your company’s name.';
    if (!values.platforms.length) errs.platforms = 'Choose at least one platform.';
    if (!values.focus) errs.focus = 'Choose what your team is focused on.';
    if (!values.focusMetric) errs.focusMetric = 'Choose the metric that tells you it’s working.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() =>
        document.querySelector('[aria-invalid="true"] input, input[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setSaving(true);
    try {
      await act(storage.completeOnboarding, {
        company: values.company.trim(),
        companyAge: values.age || null,
        industry: values.industry || null,
        platforms: values.platforms,
        focus: values.focus,
        focusMetric: values.focusMetric,
      });
      toast.success('Got it. Next, connect your data.');
      navigate('/onboarding/connect');
    } catch {
      setSaving(false);
    }
  }

  return (
    <AuthLayout back={{ to: '/sign-in', label: 'Back to Sign In' }} wide>
      <form className="auth-form ob" onSubmit={submit} noValidate>
        <h1 className="auth-title" tabIndex={-1} data-route-focus>
          Tell Us About Your Product
        </h1>
        <TextField
          label="Company Name"
          name="company"
          autoComplete="organization"
          value={values.company}
          onChange={(e) => set('company')(e.target.value)}
          error={errors.company}
        />
        <ChipQuestion
          id="age"
          label="What’s your company’s age?"
          options={pairs(AGES)}
          value={values.age}
          onChange={set('age')}
        />
        <ChipQuestion
          id="industry"
          label="What’s your company’s industry?"
          options={pairs(INDUSTRIES)}
          value={values.industry}
          onChange={set('industry')}
        />
        <ChipQuestion
          id="platforms"
          label="What platforms is your product available on?"
          options={pairs(PLATFORMS)}
          value={values.platforms}
          onChange={set('platforms')}
          multiple
          error={errors.platforms}
        />
        <ChipQuestion
          id="focus"
          label="What is the primary focus right now for your company? You can change this later."
          options={FOCUSES}
          value={values.focus}
          onChange={set('focus')}
          error={errors.focus}
        />
        <ChipQuestion
          id="focusMetric"
          label="Pick a metric you’d like to focus on."
          options={FOCUS_METRICS}
          value={values.focusMetric}
          onChange={set('focusMetric')}
          error={errors.focusMetric}
        />
        <div className="auth-actions">
          <Button type="submit" block loading={saving}>
            Continue
          </Button>
          <button
            type="button"
            className="auth-link auth-link--center"
            onClick={() =>
              toast.info('Our team replies within one business day at help@appfit.io.')
            }
          >
            Need help? Contact us.
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
