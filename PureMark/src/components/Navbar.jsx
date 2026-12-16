import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Bell, Wallet, Menu, X, Search, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import blockchainService from '../services/blockchainService';
import { userService } from '../services/userService';
import { NAV_LINKS } from '../data/navConfig';
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [walletBalance, setWalletBalance] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    const checkWalletConnection = async () => {
      try {
        if (blockchainService.isMetaMaskInstalled()) {
          const status = await blockchainService.initialize();
          if (status.connected) {
            const details = await blockchainService.getWalletDetails();
            if (details) {
              setWalletAddress(details.account);
              setWalletBalance(details.balance);
            }
          }
        }
      } catch (err) {
        console.error('Error checking wallet connection in navbar:', err);
      }
    };
    checkWalletConnection();
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const connectWallet = async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      const details = await blockchainService.connectWallet();
      setWalletAddress(details.account);
      setWalletBalance(details.balance);

      if (user) {
        try {
          const linkedUser = await userService.linkWalletAddress(details.account);
          if (linkedUser) {
            updateUser({ walletAddress: details.account });
          }
        } catch (linkErr) {
          console.error('Failed to auto-link connected wallet to user profile:', linkErr);
        }
      }
      showToast('Wallet connected successfully!', 'success');
    } catch (err) {
      console.error('MetaMask connection error:', err);
      const isPending = err.code === -32002 || 
                        (err.message && (err.message.includes('-32002') || err.message.includes('pending')));
      if (isPending) {
        showToast('Connection request pending! Click MetaMask to approve.');
      } else {
        showToast(err.message || 'Failed to connect MetaMask wallet.');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const shortAddress = walletAddress
    ? walletAddress.substring(0, 6) + '...' + walletAddress.substring(walletAddress.length - 4)
    : '';

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = e.target.search.value.trim();
    if (query) {
      navigate(`/verify?id=${encodeURIComponent(query)}`);
      e.target.reset();
      setMobileMenuOpen(false);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
          <Shield className="logo-icon animate-pulse" />
          <span className="logo-text">PureMark</span>
        </Link>

        {/* Desktop Search Bar */}
        <form onSubmit={handleSearchSubmit} className="desktop-search-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={16} />
            <input type="text" name="search" placeholder="Quick product verification..." />
          </div>
        </form>

        {/* Hamburger Trigger for Mobile */}
        <button className="mobile-menu-trigger" onClick={toggleMobileMenu} aria-label="Toggle navigation">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Navigation Menu Shell */}
        <div className={`nav-menu-wrapper ${mobileMenuOpen ? 'open' : ''}`}>
          <div className="nav-menu">
            {NAV_LINKS.filter(link => {
              const currentRole = user ? user.role : 'guest';
              return link.roles.includes(currentRole);
            }).map(link => {
              const currentRole = user ? user.role : 'guest';
              const label = link.customLabels?.[currentRole] || link.label;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="nav-actions">
            {user ? (
              <div className="user-nav-actions">
                <div className="notification-bell-container">
                  <Bell size={20} className="bell-icon" onClick={() => setShowNotifications(!showNotifications)} />
                  <span className="notification-indicator"></span>
                  
                  {showNotifications && (
                    <div className="notifications-dropdown glass-panel">
                      <p className="dropdown-title">System Activity</p>
                      <div className="dropdown-items">
                        <div className="dropdown-item">
                          <span className="bullet"></span>
                          <p>New verification scan recorded for <strong className="font-mono text-gold">PRD-8X9B</strong> in Paris, FR.</p>
                        </div>
                        <div className="dropdown-item">
                          <span className="bullet"></span>
                          <p>Decentralized transfer registered for <strong className="font-mono text-gold">PRD-3K7M</strong>.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <button 
                  onClick={connectWallet} 
                  className={`btn btn-outline wallet-btn ${walletAddress ? 'wallet-connected' : ''}`}
                >
                  <Wallet size={16} className={walletAddress ? 'gold-icon' : ''} />
                  {walletAddress ? (
                    <span className="font-mono wallet-text">
                      {shortAddress}
                    </span>
                  ) : (
                    <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
                  )}
                </button>

                <Link to="/dashboard" className="btn btn-outline dashboard-btn" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
                <button onClick={handleLogout} className="btn btn-primary logout-btn">Log Out</button>
              </div>
            ) : (
              <div className="guest-nav-actions">
                <Link to="/login" className="btn btn-outline signin-btn" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                <Link to="/signup" className="btn btn-primary signup-btn" onClick={() => setMobileMenuOpen(false)}>Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div className={`navbar-toast glass-panel ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle size={14} className="text-gold" /> : <AlertCircle size={14} style={{ color: '#ff4a4a' }} />}
          <span>{toast.message}</span>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
