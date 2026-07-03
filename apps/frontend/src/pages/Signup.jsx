import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/auth.css';

const Signup = () => {
  const { signup } = useAuth();

  useEffect(() => {
    // Automatically redirect to Keycloak when visiting /signup
    signup();
  }, [signup]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Redirecting...</h1>
        <p>Taking you to the secure registration page.</p>
      </div>
    </div>
  );
};

export default Signup;
