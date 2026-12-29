/**
 * Route table. Screens are lazy-loaded per screen (React.lazy) with skeleton fallbacks
 * shaped like the page they replace.
 *
 * Flows (Figma page in brackets):
 *   Website   /, /features, /solutions/*, /integrations, /pricing, /changelog, /contact
 *             (see screens/website/sitePaths.js)       [Claude Design canvas, Page 2]
 *   Auth      /sign-in, /sign-up, /verify-email, /forgot-password          [Sign In, Sign Up]
 *   Set up    /onboarding, /onboarding/connect                             [Set Up]
 *   App       /summary, /metrics, /metrics/new, /metrics/:id, /metrics/:id/edit
 *             /activity, /connectors, /goals, /settings, /settings/team, /settings/profile
 *   Misc      * -> 404                                                     [Misc.]
 */
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import AppShell from './components/AppShell/AppShell';
import ProtectedRoute, { GuestRoute } from './components/ProtectedRoute/ProtectedRoute';
import { AuthSkeleton, PageSkeleton } from './components/Skeleton/SkeletonLayouts';

const SiteLayout = lazy(() => import('./screens/website/SiteLayout'));
const Website = lazy(() => import('./screens/website/Website'));
const Features = lazy(() => import('./screens/website/pages/Features'));
const Integrations = lazy(() => import('./screens/website/pages/Integrations'));
const ProductManagers = lazy(() => import('./screens/website/pages/ProductManagers'));
const GrowthTeams = lazy(() => import('./screens/website/pages/GrowthTeams'));
const Executives = lazy(() => import('./screens/website/pages/Executives'));
const PricingPage = lazy(() => import('./screens/website/pages/PricingPage'));
const Changelog = lazy(() => import('./screens/website/pages/Changelog'));
const Contact = lazy(() => import('./screens/website/pages/Contact'));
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

/** The website's shared frame. It shows its own loading state for each page inside it. */
const site = (
  <Suspense fallback={<div style={{ minHeight: '100dvh', background: 'var(--dark-blue-100)' }} />}>
    <SiteLayout />
  </Suspense>
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={site}>
        <Route path="/" element={<Website />} />
        <Route path="/features" element={<Features />} />
        <Route path="/integrations" element={<Integrations />} />
        <Route path="/solutions/product-managers" element={<ProductManagers />} />
        <Route path="/solutions/growth" element={<GrowthTeams />} />
        <Route path="/solutions/executives" element={<Executives />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/changelog" element={<Changelog />} />
        <Route path="/contact" element={<Contact />} />
      </Route>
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
