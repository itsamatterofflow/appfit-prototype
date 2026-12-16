/**
 * ForgotPassword: email → code → new password, on one route.
 * Figma (Sign In page):
 * - "desktop/forgot password/01" (107:15778): "Forgot your password?", Email Address, "Reset
 *   Password", "Need help? Contact us!"; error variant (337:15703): "Something went wrong.
 *   Please try again." banner and a "Try Again" button
 * - "/02"–"/04" (107:15876, 107:15985, 107:16094): "Check your email", 6-digit code,
 *   "Start over" / "request a new one" links, "Continue" → "Verifying..."; code error
 *   (107:44764); "Verification code sent!" success message (445:32504)
 * - "/05"–"/06" (413:18149, 413:28598): "Create New Password", Enter / Re-enter New Password
 *   ("Must be 8 characters and include one symbol."), "Reset Password"
 *
 * Demo: error@appfit.io shows the server error; code 000000 shows the code error.
 * The back arrow steps back through the flow, then returns to Sign In.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
import TextField from '../../components/TextField/TextField';
import CodeInput from '../../components/CodeInput/CodeInput';
import Button from '../../components/Button/Button';
import Banner from '../../components/Banner/Banner';
import { useForm } from '../../hooks/useForm';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../components/Toast/ToastContext';
import * as storage from '../../utils/storage';
import { validateEmail, validateMatch, validateNewPassword } from '../../utils/validation';

const emailValidators = { email: validateEmail };
const passwordValidators = {
  password: validateNewPassword,
  confirm: (v, all) => validateMatch(v, all.password),
};

const TITLES = {
  email: 'Forgot your password?',
  code: 'Check your email',
  password: 'Create New Password',
};

function HelpLink() {
  const toast = useToast();
  return (
    <button
      type="button"
      className="auth-link auth-link--center"
      onClick={() => toast.info('Our team replies within one business day at help@appfit.io.')}
    >
      Need help? Contact us!
    </button>
  );
}

function EmailStep({ initial, onSent }) {
  const { values, field, validateAll } = useForm({ email: initial }, emailValidators);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!validateAll()) return;
    setSending(true);
    try {
      await storage.requestPasswordReset(values.email);
      onSent(values.email.trim().toLowerCase());
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-fields">
        <div>
          <h1 className="auth-title" tabIndex={-1} data-route-focus>
            {TITLES.email}
          </h1>
          <p className="auth-lede">
            No worries. Enter your email below. We’ll send you a code to reset your password.
          </p>
        </div>
        {error && <Banner tone="error">{error}</Banner>}
        <TextField
          label="Email Address"
          type="email"
          inputMode="email"
          autoComplete="email"
          {...field('email')}
        />
      </div>
      <div className="auth-actions">
        <Button type="submit" block loading={sending}>
          {error ? 'Try Again' : 'Reset Password'}
        </Button>
        <HelpLink />
      </div>
    </form>
  );
}

function CodeStep({ email, onVerified, onStartOver }) {
  const toast = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [sentAgain, setSentAgain] = useState(false);

  async function verify(value = code) {
    if (value.length < 6) {
      setError('Enter all 6 digits from the email.');
      return;
    }
    setError('');
    setVerifying(true);
    try {
      await storage.verifyCode(value);
      onVerified();
    } catch (err) {
      setError(err.message);
      setCode('');
      setVerifying(false);
    }
  }

  async function resend() {
    setResending(true);
    try {
      await storage.resendCode();
      setSentAgain(true);
      toast.info(`New code sent to ${email}.`);
    } finally {
      setResending(false);
    }
  }

  return (
    <form
      className="auth-form"
      onSubmit={(e) => {
        e.preventDefault();
        verify();
      }}
      noValidate
    >
      <div className="auth-fields">
        <div>
          <h1 className="auth-title" tabIndex={-1} data-route-focus>
            {TITLES.code}
          </h1>
          <p className="auth-lede">
            A verification code has been sent to <span className="auth-em">{email}</span>. Please
            enter it below to create a new password.
          </p>
        </div>
        <Banner tone="success" compact>
          {sentAgain ? 'New verification code sent!' : 'Verification code sent!'}
        </Banner>
        <CodeInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError('');
          }}
          onComplete={verify}
          error={error}
          disabled={verifying}
        />
        <div className="auth-note">
          <p>
            Entered the wrong email?{' '}
            <button type="button" className="auth-inline-link" onClick={onStartOver}>
              Start over.
            </button>
          </p>
          <p>
            Didn’t receive the email? Check your spam folder or{' '}
            <button
              type="button"
              className="auth-inline-link"
              onClick={resend}
              disabled={resending}
            >
              {resending ? 'sending…' : 'request a new one.'}
            </button>
          </p>
        </div>
      </div>
      <div className="auth-actions">
        <Button type="submit" block loading={verifying}>
          {verifying ? 'Verifying...' : 'Continue'}
        </Button>
        <HelpLink />
      </div>
    </form>
  );
}

function PasswordStep({ onDone }) {
  const { field, validateAll } = useForm({ password: '', confirm: '' }, passwordValidators);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!validateAll()) return;
    setSaving(true);
    try {
      await storage.resetPassword();
      onDone();
    } catch {
      setSaving(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-fields">
        <h1 className="auth-title" tabIndex={-1} data-route-focus>
          {TITLES.password}
        </h1>
        <TextField
          label="Enter New Password"
          type="password"
          revealable
          autoComplete="new-password"
          hint="Must be 8 characters and include one symbol."
          {...field('password')}
        />
        <TextField
          label="Re-enter New Password"
          type="password"
          revealable
          autoComplete="new-password"
          {...field('confirm')}
        />
      </div>
      <div className="auth-actions">
        <Button type="submit" block loading={saving}>
          Reset Password
        </Button>
      </div>
    </form>
  );
}

export default function ForgotPassword() {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  useDocumentTitle(TITLES[step]);

  const back =
    step === 'email'
      ? { to: '/sign-in', label: 'Back to Sign In' }
      : {
          to: '/forgot-password',
          label: 'Back',
          onClick: () => setStep(step === 'code' ? 'email' : 'code'),
        };

  return (
    <AuthLayout back={back}>
      {step === 'email' && (
        <EmailStep
          initial={email}
          onSent={(e) => {
            setEmail(e);
            setStep('code');
          }}
        />
      )}
      {step === 'code' && (
        <CodeStep
          email={email}
          onVerified={() => setStep('password')}
          onStartOver={() => {
            storage.clearPending();
            setStep('email');
          }}
        />
      )}
      {step === 'password' && (
        <PasswordStep
          onDone={() => {
            toast.success('Password updated. Sign in with your new password.');
            navigate('/sign-in', { replace: true });
          }}
        />
      )}
    </AuthLayout>
  );
}
