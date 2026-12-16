/**
 * ProtectedRoute: wraps signed-in screens.
 * Not signed in -> /sign-in, remembering where they were headed (returned to after sign-in).
 *
 * Props: children
 */
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return children;
}

/** The inverse: auth screens bounce signed-in users into the app. */
export function GuestRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/metrics" replace />;
  return children;
}
