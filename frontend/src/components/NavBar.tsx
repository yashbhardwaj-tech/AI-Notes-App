import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { ThemeToggle } from './ThemeToggle';
import './NavBar.css';

export function NavBar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon">✦</span>
          AI Notes
        </Link>

        <div className="navbar-right">
          <ThemeToggle />
          {user && (
            <>
              <span className="navbar-avatar" title={user.email}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="navbar-name">{user.name}</span>
              <button className="secondary" onClick={logout}>
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
