import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Navigate } from 'react-router-dom';
import apiClient from '../services/apiClient.js';
import Loader from '../components/Loader.jsx';

const AdminDashboard = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchStats = async () => {
      try {
        const response = await apiClient.get('/admin/stats');
        setStats(response.data.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load admin stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [isAdmin]);

  if (authLoading) return <Loader />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="page-container">
      <div style={{ marginBottom: 'var(--spacing-6)' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'var(--color-text-main)', letterSpacing: '-0.025em' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--spacing-2)' }}>System overview and statistics</p>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--spacing-6)' }}>
          <div style={{ 
            padding: 'var(--spacing-6)', 
            backgroundColor: 'var(--color-surface)', 
            borderRadius: 'var(--border-radius-lg)', 
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', marginBottom: 'var(--spacing-4)' }}>
              <div style={{ padding: 'var(--spacing-2)', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3 style={{ fontSize: '1.125rem', color: 'var(--color-text-muted)', fontWeight: '500', margin: 0 }}>Total Users</h3>
            </div>
            <p style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>{stats?.usersCount || 0}</p>
          </div>
          
          <div style={{ 
            padding: 'var(--spacing-6)', 
            backgroundColor: 'var(--color-surface)', 
            borderRadius: 'var(--border-radius-lg)', 
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)', marginBottom: 'var(--spacing-4)' }}>
              <div style={{ padding: 'var(--spacing-2)', backgroundColor: '#ccfbf1', color: '#0f766e', borderRadius: 'var(--border-radius-sm)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <h3 style={{ fontSize: '1.125rem', color: 'var(--color-text-muted)', fontWeight: '500', margin: 0 }}>Total Trips</h3>
            </div>
            <p style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>{stats?.tripsCount || 0}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
