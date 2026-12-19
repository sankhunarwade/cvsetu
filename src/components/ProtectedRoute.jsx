import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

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
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full border-3 border-orange-500/30 border-t-orange-500 animate-spin" />
          <p className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
            Verifying session...
          </p>
        </div>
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
