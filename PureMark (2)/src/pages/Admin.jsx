import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users, Activity, Settings, AlertTriangle } from 'lucide-react';

function Admin() {
  const { user } = useAuth();

  if (!user || user.role !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="page-container animate-fade-in" style={{ padding: '2rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Admin Control Center</h1>
        <p>Platform management and ecosystem analytics.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '1rem', borderRadius: '12px' }}>
            <Users size={32} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)' }}>Active Users</h4>
            <h2 style={{ margin: 0 }}>1,248</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--gold-primary)', padding: '1rem', borderRadius: '12px' }}>
            <Activity size={32} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)' }}>Daily Scans</h4>
            <h2 style={{ margin: 0 }}>4,892</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '1rem', borderRadius: '12px' }}>
            <AlertTriangle size={32} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)' }}>Flags/Counterfeits</h4>
            <h2 style={{ margin: 0 }}>34</h2>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
          <h3>System Settings</h3>
          <Settings size={20} className="gold-icon" />
        </div>
        <p style={{ color: 'var(--text-muted)' }}>Advanced configuration and user role management will appear here.</p>
      </div>
    </div>
  );
}

export default Admin;
