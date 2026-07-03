import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/auth.css';

const Login = () => {
  const { login } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    // Automatically redirect to Keycloak when visiting /login
    login().catch(err => {
      console.error("Login redirect failed:", err);
      setError(err.message || 'Failed to initialize login.');
    });
  }, [login]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        {error ? (
          <>
            <h1 style={{color: 'var(--color-danger)'}}>Connection Error</h1>
            <div className="error-message">{error}</div>
            <p className="auth-subtitle" style={{marginBottom: 0}}>Please try refreshing the page.</p>
          </>
        ) : (
          <>
            <h1>GlobeTrotter</h1>
            <p className="auth-subtitle">Securing your connection...</p>
            <div className="spinner-container">
              <div className="spinner" aria-hidden="true"></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
