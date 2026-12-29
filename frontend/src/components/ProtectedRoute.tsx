import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

/** Shows the page only if logged in; otherwise sends the user to /login. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="full-center" aria-label="Loading">
        <div className="spinner" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
