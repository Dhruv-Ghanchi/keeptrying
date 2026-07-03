import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userManager } from '../auth/oidcService.js';

const AuthCallback = () => {
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    userManager.signinRedirectCallback()
      .then((user) => {
        navigate('/dashboard', { replace: true });
      })
      .catch((err) => {
        console.error('Error during OIDC callback:', err);
        setError(err.message);
      });
  }, [navigate]);

  if (error) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Error during authentication: {error}</div>;
  }

  return <div style={{ padding: '2rem', textAlign: 'center' }}>Completing login...</div>;
};

export default AuthCallback;
