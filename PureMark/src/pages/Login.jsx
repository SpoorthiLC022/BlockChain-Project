import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isWalletConnecting, setIsWalletConnecting] = useState(false);
  const navigate = useNavigate();
  const { login, loginWithWallet } = useAuth();

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const success = await login(email, password);
      if (success) {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Email login error:', err);
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleWalletLogin = async () => {
    setError('');
    setIsWalletConnecting(true);

    try {
      const success = await loginWithWallet();
      if (success) {
        navigate('/dashboard');
      } else {
        setError('MetaMask login failed. Please ensure your wallet is unlocked.');
      }
    } catch (err) {
      console.error('MetaMask login error:', err);
      const isPending = err.code === -32002 || 
                        (err.message && (err.message.includes('-32002') || err.message.includes('pending')));
      if (isPending) {
        setError('A wallet connection request is already pending! Please open your MetaMask extension (click the fox icon in your toolbar) to approve the connection.');
      } else {
        setError(err.message || 'Failed to authenticate with MetaMask.');
      }
    } finally {
      setIsWalletConnecting(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Sign in to access your digital vault.</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          
          <button type="submit" disabled={isLoggingIn} className="btn btn-primary w-100 mt-4">
            {isLoggingIn ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button 
          onClick={handleWalletLogin} 
          disabled={isWalletConnecting}
          className="btn btn-outline w-100 wallet-btn"
        >
          {isWalletConnecting ? 'Connecting Wallet...' : 'Connect MetaMask Wallet'}
        </button>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/signup" className="toggle-link">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
