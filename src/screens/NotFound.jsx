/**
 * NotFound: 404.
 * Figma: "404" section (593:30197): desktop (593:30491) and mobile (593:30654) show the page
 * inside the app shell: page title, then a compact error banner "Something went wrong, try
 * refreshing or going back." This adds the two ways out the banner mentions.
 *
 * Inside the shell (a metric that doesn't exist) it renders as page content. For unknown
 * URLs (the "*" route, outside the shell) pass `standalone` to wrap it in the auth frame.
 *
 * Props: standalone, title (default "Page not found")
 */
import { Link, useNavigate } from 'react-router';
import PageHeader from '../components/AppShell/PageHeader';
import AuthLayout from '../components/AuthLayout/AuthLayout';
import Banner from '../components/Banner/Banner';
import Button from '../components/Button/Button';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './NotFound.css';

function Body({ signedIn }) {
  const navigate = useNavigate();
  return (
    <div className="not-found">
      <Banner tone="error" compact>
        We couldn’t find that page. The link may be out of date, or the page was moved.
      </Banner>
      <div className="not-found__actions">
        <Button
          variant="outline"
          size="medium"
          leadingIcon="arrow-left"
          onClick={() => navigate(-1)}
        >
          Go Back
        </Button>
        <Button as={Link} to={signedIn ? '/metrics' : '/sign-in'} size="medium">
          {signedIn ? 'Go to Metrics' : 'Go to Sign In'}
        </Button>
      </div>
    </div>
  );
}

export default function NotFound({ standalone = false, title = 'Page not found' }) {
  useDocumentTitle(title);
  const { user } = useAuth();
  if (standalone) {
    return (
      <AuthLayout>
        <div className="auth-form">
          <h1 className="auth-title" tabIndex={-1} data-route-focus>
            {title}
          </h1>
          <Body signedIn={Boolean(user)} />
        </div>
      </AuthLayout>
    );
  }
  return (
    <>
      <PageHeader title={title} />
      <Body signedIn={Boolean(user)} />
    </>
  );
}
