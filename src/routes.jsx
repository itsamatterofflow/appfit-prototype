/**
 * Route table. Screens are lazy-loaded per screen (React.lazy) with skeleton fallbacks
 * shaped like the page they replace.
 *
 * Flows (Figma page in brackets):
 *   Auth      /sign-in, /sign-up, /verify-email, /forgot-password          [Sign In, Sign Up]
 *   Set up    /onboarding, /onboarding/connect                             [Set Up]
 *   App       /summary, /metrics, /metrics/new, /metrics/:id, /metrics/:id/edit
 *             /activity, /connectors, /goals, /settings, /settings/team, /settings/profile
 *   Misc      * -> 404                                                     [Misc.]
 */
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import AppShell from './components/AppShell/AppShell';
import ProtectedRoute, { GuestRoute } from './components/ProtectedRoute/ProtectedRoute';
import { AuthSkeleton, PageSkeleton } from './components/Skeleton/SkeletonLayouts';
import { useAuth } from './context/AuthContext';
import { useTimeline } from './context/TimelineContext';

const SignIn = lazy(() => import('./screens/auth/SignIn'));
const SignUp = lazy(() => import('./screens/auth/SignUp'));
const VerifyEmail = lazy(() => import('./screens/auth/VerifyEmail'));
const ForgotPassword = lazy(() => import('./screens/auth/ForgotPassword'));
const Onboarding = lazy(() => import('./screens/setup/Onboarding'));
const ConnectSource = lazy(() => import('./screens/setup/ConnectSource'));
const Summary = lazy(() => import('./screens/summary/Summary'));
const MetricList = lazy(() => import('./screens/metrics/MetricList'));
const MetricDetails = lazy(() => import('./screens/metrics/MetricDetails'));
const MetricEditor = lazy(() => import('./screens/metrics/MetricEditor'));
const Activity = lazy(() => import('./screens/activity/Activity'));
const Connectors = lazy(() => import('./screens/connectors/Connectors'));
const Goals = lazy(() => import('./screens/goals/Goals'));
const Settings = lazy(() => import('./screens/settings/Settings'));
const Team = lazy(() => import('./screens/settings/Team'));
const Profile = lazy(() => import('./screens/settings/Profile'));
const NotFound = lazy(() => import('./screens/NotFound'));

const auth = (el) => (
  <GuestRoute>
    <Suspense fallback={<AuthSkeleton />}>{el}</Suspense>
  </GuestRoute>
);
const page = (el) => <Suspense fallback={<PageSkeleton />}>{el}</Suspense>;

/** "/" sends people to the right place for their state. */
function Home() {
  const { user } = useAuth();
  const { state } = useTimeline();
  if (!user) return <Navigate to="/sign-in" replace />;
  if (state && !state.project?.onboarded) return <Navigate to="/onboarding" replace />;
  return <Navigate to="/metrics" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/sign-in" element={auth(<SignIn />)} />
      <Route path="/sign-up" element={auth(<SignUp />)} />
      <Route
        path="/verify-email"
        element={
          <Suspense fallback={<AuthSkeleton />}>
            <VerifyEmail />
          </Suspense>
        }
      />
      <Route path="/forgot-password" element={auth(<ForgotPassword />)} />

      {/* Set-up flow: signed in, full-screen (no sidebar), like the Figma onboarding frames. */}
      <Route path="/onboarding" element={<ProtectedRoute>{page(<Onboarding />)}</ProtectedRoute>} />
      <Route
        path="/onboarding/connect"
        element={<ProtectedRoute>{page(<ConnectSource />)}</ProtectedRoute>}
      />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/summary" element={page(<Summary />)} />
        <Route path="/metrics" element={page(<MetricList />)} />
        <Route path="/metrics/new" element={page(<MetricEditor />)} />
        <Route path="/metrics/:metricId" element={page(<MetricDetails />)} />
        <Route path="/metrics/:metricId/edit" element={page(<MetricEditor />)} />
        <Route path="/activity" element={page(<Activity />)} />
        <Route path="/connectors" element={page(<Connectors />)} />
        <Route path="/goals" element={page(<Goals />)} />
        <Route path="/settings" element={page(<Settings />)} />
        <Route path="/settings/team" element={page(<Team />)} />
        <Route path="/settings/profile" element={page(<Profile />)} />
      </Route>

      <Route path="*" element={page(<NotFound standalone />)} />
    </Routes>
  );
}
