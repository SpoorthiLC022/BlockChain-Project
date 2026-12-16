import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { historyService } from '../services/historyService';
import { User, Mail, Shield, CheckCircle, XCircle, Search, MapPin, Clock, Edit2 } from 'lucide-react';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [recentActivities, setRecentActivities] = useState([]);
  const [stats, setStats] = useState({ total: 0, authentic: 0, fake: 0 });

  useEffect(() => {
    const fetchData = async () => {
      const history = await historyService.getHistory();
      setRecentActivities(history.slice(0, 4));
      
      const statsData = await historyService.getStats();
      setStats(statsData);
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard-wrapper animate-fade-in">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Manage your account and view verification insights.</p>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Profile & Actions */}
        <div className="dashboard-sidebar">
          {/* User Profile Card */}
          <div className="profile-card glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="profile-avatar">
              <User size={40} className="gold-icon" />
            </div>
            <div className="profile-info">
              <h3>{user?.name || 'Guest User'}</h3>
              <p className="profile-role"><Shield size={14} /> {user?.role || 'Customer'}</p>
              <p className="profile-email"><Mail size={14} /> {user?.email || 'user@example.com'}</p>
            </div>
            <button className="btn btn-outline btn-sm w-100 mt-3 flex-center-gap">
              <Edit2 size={16} /> Edit Profile
            </button>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <Link to="/verify" className="action-btn">
                <Search size={20} className="gold-icon" />
                <span>Verify Product</span>
              </Link>
              <Link to="/track" className="action-btn">
                <MapPin size={20} className="gold-icon" />
                <span>Track Product</span>
              </Link>
              <Link to="/history" className="action-btn">
                <Clock size={20} className="gold-icon" />
                <span>View History</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Stats & Activity */}
        <div className="dashboard-main">
          {/* Stats Section */}
          <div className="stats-container animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="stat-box glass-panel">
              <div className="stat-icon-wrapper blue">
                <Search size={24} />
              </div>
              <div className="stat-details">
                <h4>Total Verifications</h4>
                <h2>{stats.total}</h2>
              </div>
            </div>
            <div className="stat-box glass-panel">
              <div className="stat-icon-wrapper green">
                <CheckCircle size={24} />
              </div>
              <div className="stat-details">
                <h4>Authentic</h4>
                <h2>{stats.authentic}</h2>
              </div>
            </div>
            <div className="stat-box glass-panel">
              <div className="stat-icon-wrapper red">
                <XCircle size={24} />
              </div>
              <div className="stat-details">
                <h4>Non-Authentic</h4>
                <h2>{stats.fake}</h2>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="activity-section glass-panel animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="activity-header">
              <h3>Recent Activity</h3>
              <Link to="/history" className="view-all-link">View All</Link>
            </div>
            
            <div className="table-responsive">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.map((activity) => (
                    <tr key={activity.id}>
                      <td className="font-mono">{activity.serial || activity.productId}</td>
                      <td>{activity.method}</td>
                      <td>
                        <span className={`status-badge ${(activity.result || activity.status).toLowerCase()}`}>
                          {(activity.result || activity.status) === 'Authentic' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                          {activity.result || activity.status}
                        </span>
                      </td>
                      <td className="text-muted">{activity.time || 'Just now'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/* Bookmarks Section */}
          <div className="bookmarks-section glass-panel animate-slide-up" style={{ animationDelay: '0.5s', marginTop: '2rem' }}>
            <div className="activity-header">
              <h3>Saved Bookmarks</h3>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: '8px', flex: 1, minWidth: '200px' }}>
                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--gold-primary)' }}>PRD-8X9B-2023</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Classic Noir Flap - Aura Paris</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <Link to="/track" style={{ fontSize: '0.85rem', color: 'var(--text-main)', textDecoration: 'none' }}>Track</Link>
                  <span style={{ fontSize: '0.85rem', color: '#f87171', cursor: 'pointer' }}>Remove</span>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: '8px', flex: 1, minWidth: '200px' }}>
                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--gold-primary)' }}>AUTH123</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Vintage Tote - Verified</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <Link to="/track" style={{ fontSize: '0.85rem', color: 'var(--text-main)', textDecoration: 'none' }}>Track</Link>
                  <span style={{ fontSize: '0.85rem', color: '#f87171', cursor: 'pointer' }}>Remove</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
