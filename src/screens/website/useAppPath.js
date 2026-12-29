/** Where "Open AppFit" goes for a signed-in person; null when signed out. */
import { useAuth } from '../../context/AuthContext';
import { useTimeline } from '../../context/TimelineContext';

export function useAppPath() {
  const { user } = useAuth();
  const { state } = useTimeline();
  if (!user) return null;
  return state && !state.project?.onboarded ? '/onboarding' : '/metrics';
}
