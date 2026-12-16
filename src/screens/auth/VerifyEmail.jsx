/**
 * VerifyEmail: enter the 6-digit code sent after sign-up (built as drawn).
 * Figma: "2.0 Verify Email" (107:14897): "Check Your Email", "Please enter the verification
 * code we sent to user@company.com", six code boxes, "Verify", envelope icon, "Didn’t get the
 * email? Check your spam folder or request a new verification email >", "Enter the wrong
 * the email? Start over >" (typo fixed: "Entered the wrong email?").
 *
 * Demo: any 6 digits work; 000000 shows the error state. Success signs in and goes to
 * onboarding. Without a pending sign-up it sends people back to /sign-up.
 */
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import LegacyAuthLayout from '../../components/AuthLayout/LegacyAuthLayout';
import CodeInput from '../../components/CodeInput/CodeInput';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import { useAuth } from '../../context/AuthContext';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import './VerifyEmail.css';

export default function VerifyEmail() {
  useDocumentTitle('Check your email');
  const { verifyCode } = useAuth();
  const { setState } = useTimeline();
  const toast = useToast();
  const navigate = useNavigate();
  const [pending] = useState(() => storage.getPending());
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  if (!pending || pending.kind !== 'signup') return <Navigate to="/sign-up" replace />;
  const email = pending.user.email;

  async function verify(value = code) {
    if (value.length < 6) {
      setError('Enter all 6 digits from the email.');
      return;
    }
    setError('');
    setVerifying(true);
    try {
      const { user } = await verifyCode(value);
      setState(storage.getStateSync());
      toast.success(`Welcome to AppFit, ${user.firstName}!`);
      navigate('/onboarding', { replace: true });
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
      toast.info(`New code sent to ${email}. It expires in 10 minutes.`);
    } finally {
      setResending(false);
    }
  }

  return (
    <LegacyAuthLayout>
      <form
        className="verify"
        onSubmit={(e) => {
          e.preventDefault();
          verify();
        }}
        noValidate
      >
        <h1 className="legacy-title" tabIndex={-1} data-route-focus>
          Check Your Email
        </h1>
        <p className="legacy-body verify__lede">
          Please enter the verification code we sent to <strong>{email}</strong>
        </p>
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
        <Button type="submit" block loading={verifying}>
          {verifying ? 'Verifying…' : 'Verify'}
        </Button>
        <p className="verify__hint">Demo: any 6 digits work. 000000 shows the error.</p>

        <Icon name="envelope-outline" size={24} className="verify__icon" />
        <p className="legacy-body">
          Didn’t get the email? Check your spam folder or
          <br />
          <button type="button" className="legacy-link" onClick={resend} disabled={resending}>
            {resending ? 'Sending…' : 'request a new verification email ›'}
          </button>
        </p>
        <p className="legacy-body">
          Entered the wrong email?
          <br />
          <Link to="/sign-up" className="legacy-link" onClick={() => storage.clearPending()}>
            Start over ›
          </Link>
        </p>
      </form>
    </LegacyAuthLayout>
  );
}
