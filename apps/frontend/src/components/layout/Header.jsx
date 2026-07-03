import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import './Header.css';

const Header = () => {
  const { isAuthenticated, logout, isAdmin, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Hide header buttons on login/signup pages
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get user initials for avatar
  const getInitials = () => {
    if (!user) return 'U';
    const first = user.given_name?.[0] || user.preferred_username?.[0] || 'U';
    const last = user.family_name?.[0] || '';
    return `${first}${last}`.toUpperCase();
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/dashboard" className="brand">
          <span className="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
          </span>
          GlobeTrotter
        </Link>

        <nav className="nav">
          {isAuthenticated ? (
            <div className="user-controls">
              {isAdmin && (
                <Link to="/admin" className="admin-badge">
                  Admin
                </Link>
              )}
              <Link to="/profile" className="profile-avatar" title={user?.preferred_username || 'Profile'}>
                {getInitials()}
              </Link>
              <button className="logout-btn" onClick={handleLogout} title="Logout">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
              </button>
            </div>
          ) : !isAuthPage ? (
            <div className="user-controls">
              <Link to="/login" className="btn btn-secondary">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Sign up
              </Link>
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
};

export default Header;
