import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Bell, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const connectWallet = () => {
    alert("Wallet integration (e.g. MetaMask) would connect here.");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Shield className="logo-icon" />
          <span>PureMark</span>
        </Link>
        <div className="nav-menu" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div className="search-bar" style={{ position: 'relative', marginRight: '1rem' }}>
            <input type="text" placeholder="Search product ID..." style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.4rem 1rem', borderRadius: '20px', color: '#fff', fontSize: '0.85rem', width: '200px' }} />
          </div>
          <Link to="/verify" className={`nav-link ${location.pathname === '/verify' ? 'active' : ''}`}>Verify</Link>
          <Link to="/track" className={`nav-link ${location.pathname === '/track' ? 'active' : ''}`}>Track</Link>
          <Link to="/transparency" className={`nav-link ${location.pathname === '/transparency' ? 'active' : ''}`}>Transparency</Link>
          <Link to="/how-it-works" className={`nav-link ${location.pathname === '/how-it-works' ? 'active' : ''}`}>How It Works</Link>
        </div>
        <div className="nav-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              {(user.role === 'Manufacturer' || user.role === 'Admin') && (
                <Link to="/generate-qr" className="nav-link" style={{ fontSize: '0.9rem', color: 'var(--gold-primary)' }}>Generate QR</Link>
              )}
              <div style={{ position: 'relative' }}>
                <Bell size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setShowNotifications(!showNotifications)} />
                <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', width: '8px', height: '8px', borderRadius: '50%' }}></span>
                {showNotifications && (
                  <div className="glass-panel" style={{ position: 'absolute', top: '30px', right: '-50px', width: '250px', padding: '1rem', zIndex: 100 }}>
                    <p style={{ fontSize: '0.85rem', margin: '0 0 0.5rem', color: 'var(--gold-primary)' }}>Notifications</p>
                    <p style={{ fontSize: '0.85rem', margin: 0, color: 'var(--text-main)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>New scan detected for PRD-8X9B...</p>
                    <p style={{ fontSize: '0.85rem', margin: '0.5rem 0 0', color: 'var(--text-main)' }}>Ownership transfer complete.</p>
                  </div>
                )}
              </div>
              <button onClick={connectWallet} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
                <Wallet size={16} /> Wallet
              </button>
              <Link to="/dashboard" className="btn btn-outline">Dashboard</Link>
              <button onClick={handleLogout} className="btn btn-primary">Log Out</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Sign In</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
