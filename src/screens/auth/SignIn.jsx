/**
 * SignIn
 * Figma: "desktop/sign in/01" (106:14423), "/02" (107:15680), mobile "mobile - sign in -
 * static" (106:14653). Error banner: "error message" (371:27486).
 *
 * Any well-formed email + password signs in (the brief's fake auth). Empty or badly
 * formatted fields show the designed field errors. Demo hook: error@appfit.io shows the
 * "Something went wrong" banner.
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
import TextField from '../../components/TextField/TextField';
import Button from '../../components/Button/Button';
import Banner from '../../components/Banner/Banner';
import { useForm } from '../../hooks/useForm';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/ToastContext';
import { validateEmail, validatePassword } from '../../utils/validation';

const validators = { email: validateEmail, password: (v) => validatePassword(v) };

export default function SignIn() {
  useDocumentTitle('Sign in');
  const { signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { values, field, validateAll } = useForm({ email: '', password: '' }, validators);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      const user = await signIn(values);
      toast.success(`Welcome back, ${user.firstName}!`);
      // Return to the page that sent them here (ProtectedRoute stores it), else Metrics.
      navigate(location.state?.from || '/metrics', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-fields">
          <h1 className="auth-title" tabIndex={-1} data-route-focus>
            Welcome back!
          </h1>
          {serverError && <Banner tone="error">{serverError}</Banner>}
          <TextField
            label="Email Address"
            type="email"
            autoComplete="email"
            inputMode="email"
            {...field('email')}
          />
          <div className="auth-field-group">
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              revealable
              {...field('password')}
            />
            <Link className="auth-link" to="/forgot-password">
              Forgot Password?
            </Link>
          </div>
        </div>
        <div className="auth-actions">
          <Button type="submit" block loading={submitting}>
            Sign In
          </Button>
          <Button as={Link} to="/sign-up" variant="text" block>
            Don’t have an account?
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
