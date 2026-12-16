import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <Shield className="logo-icon" size={24} />
            <span>PureMark</span>
          </Link>
          <p className="footer-desc">
            Blockchain-based authentication and supply chain transparency for luxury handbags.
          </p>
        </div>
        
        <div className="footer-links">
          <div className="link-group">
            <h3>Platform</h3>
            <Link to="/verify">Verify Product</Link>
            <Link to="/track">Track Origins</Link>
            <Link to="/transparency">Transparency</Link>
          </div>
          <div className="link-group">
            <h3>Company</h3>
            <Link to="/about">About Us</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/dashboard">Partner Portal</Link>
          </div>
          <div className="link-group">
            <h3>Resources</h3>
            <Link to="/verify">QR Verification</Link>
            <Link to="/track">Supply Chain Tracker</Link>
            <Link to="/transparency">Provenance Ledger</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} PureMark. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
