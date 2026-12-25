import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './NavBar.css';

export function NavBar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        AI Notes
      </Link>
      {user && (
        <div className="navbar-user">
          <span className="muted">Hi, {user.name}</span>
          <button className="secondary" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
