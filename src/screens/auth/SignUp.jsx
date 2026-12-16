/**
 * SignUp: create an account (built as drawn, per the product owner).
 * Figma: "1.0 - Create Account" (107:14874): navy page, logo on top, two-panel card. Left:
 * product graphic, "Stay on Top of Your Metrics", "Keep your team on track all year.",
 * "Works on any desktop, iOS, or Android device." Right: "Create Your Account", First Name,
 * Last Name, Email Address ("Use your work email address"), Password ("8 characters
 * minimum") with show/hide, Terms checkbox, "Sign Up" (disabled until the box is checked),
 * divider, "Already have an account?".
 *
 * Responsive: under 900px the left panel is hidden and the form fills the card.
 * Next step: /verify-email.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import LegacyAuthLayout from '../../components/AuthLayout/LegacyAuthLayout';
import TextField from '../../components/TextField/TextField';
import Button from '../../components/Button/Button';
import Banner from '../../components/Banner/Banner';
import { useForm } from '../../hooks/useForm';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastContext';
import { validateEmail, validatePassword, validateRequired } from '../../utils/validation';
import graphic from '../../assets/illustrations/signup-graphic.png';
import './SignUp.css';

const validators = {
  firstName: (v) => validateRequired(v, 'First name'),
  lastName: (v) => validateRequired(v, 'Last name'),
  email: validateEmail,
  password: (v) =>
    validatePassword(v, { minLength: 8 }).replace('Enter your password.', 'Create a password.'),
};

export default function SignUp() {
  useDocumentTitle('Create your account');
  const { signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { values, field, validateAll } = useForm(
    { firstName: '', lastName: '', email: '', password: '' },
    validators,
  );
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    if (!validateAll() || !agreed) return;
    setSubmitting(true);
    try {
      const { email } = await signUp(values);
      toast.info(`We sent a 6-digit code to ${email}.`);
      navigate('/verify-email');
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <LegacyAuthLayout wide>
      <div className="signup">
        <aside className="signup__panel" aria-label="About AppFit">
          <img
            className="signup__graphic"
            src={graphic}
            width="311"
            height="273"
            alt="AppFit dashboard with weekly bar charts, an On Track badge and notifications from Amplitude, Segment, Google Play and the App Store."
          />
          <p className="signup__headline">Stay on Top of Your Metrics</p>
          <p className="signup__tagline">Keep your team on track all year.</p>
          <p className="signup__devices">Works on any desktop, iOS, or Android device.</p>
        </aside>

        <form className="signup__form" onSubmit={handleSubmit} noValidate>
          <h1 className="legacy-title signup__title" tabIndex={-1} data-route-focus>
            Create Your Account
          </h1>
          {serverError && <Banner tone="error">{serverError}</Banner>}
          <TextField label="First Name" autoComplete="given-name" {...field('firstName')} />
          <TextField label="Last Name" autoComplete="family-name" {...field('lastName')} />
          <TextField
            label="Email Address"
            type="email"
            inputMode="email"
            autoComplete="email"
            hint="Use your work email address"
            {...field('email')}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            revealable
            hint="8 characters minimum"
            {...field('password')}
          />
          <label className="signup__terms">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              I agree to the{' '}
              <a href="#terms" onClick={(e) => e.preventDefault()} className="legacy-link">
                Terms
              </a>{' '}
              and{' '}
              <a href="#privacy" onClick={(e) => e.preventDefault()} className="legacy-link">
                Privacy Policy
              </a>
            </span>
          </label>
          <Button
            type="submit"
            block
            loading={submitting}
            disabled={!agreed}
            aria-describedby={agreed ? undefined : 'terms-note'}
          >
            Sign Up
          </Button>
          {!agreed && (
            <p id="terms-note" className="visually-hidden">
              Agree to the Terms and Privacy Policy to sign up.
            </p>
          )}
          <hr className="signup__divider" />
          <Link to="/sign-in" className="legacy-link signup__signin">
            Already have an account?
          </Link>
        </form>
      </div>
    </LegacyAuthLayout>
  );
}
