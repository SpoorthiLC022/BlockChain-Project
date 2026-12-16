import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Search, MapPin, Clock, Shield } from 'lucide-react';

/**
 * QuickActions Component
 * Renders quick navigation actions for the Dashboard.
 */
export const QuickActions = React.memo(({ role }) => {
  return (
    <div className="quick-actions glass-panel animate-slide-up">
      <h3>Quick Actions</h3>
      <div className="action-buttons">
        {role === 'Manufacturer' && (
          <>
            <Link to="/generate-qr" className="action-btn action-mint-btn">
              <QrCode size={18} className="gold-icon animate-pulse" />
              <span className="text-gold">Mint Digital Twin</span>
            </Link>
            <Link to="/admin" className="action-btn">
              <Shield size={18} className="gold-icon" />
              <span>Admin Control Center</span>
            </Link>
          </>
        )}
        <Link to="/verify" className="action-btn">
          <Search size={18} className="gold-icon" />
          <span>Verify Handbag</span>
        </Link>
        <Link to="/track" className="action-btn">
          <MapPin size={18} className="gold-icon" />
          <span>Supply Chain Route</span>
        </Link>
        <Link to="/history" className="action-btn">
          <Clock size={18} className="gold-icon" />
          <span>Audit History Logs</span>
        </Link>
      </div>
    </div>
  );
});

QuickActions.displayName = 'QuickActions';
