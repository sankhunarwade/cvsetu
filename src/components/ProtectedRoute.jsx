import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import RingLoader from './RingLoader';

/**
 * Route guard that restricts access to authenticated users.
 * While Supabase session restoration is in progress, renders a minimal loading state.
 * Unauthenticated visitors are redirected to `/` with router state so App opens the Sign-In modal.
 */
export default function ProtectedRoute({ children, reason = 'Sign in to access this page' }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-700 dark:text-neutral-200">
        <RingLoader size="lg" label="Verifying session..." />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          requireAuth: true,
          reason,
          from: location.pathname,
        }}
      />
    );
  }

  return children;
}
