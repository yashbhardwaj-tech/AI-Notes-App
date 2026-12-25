import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

/** Shows the page only if logged in; otherwise sends the user to /login. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <p className="page muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
