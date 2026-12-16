import React from 'react';
import { Factory, Package, Send, ShoppingCart, Award, CheckCircle, Shield } from 'lucide-react';

/**
 * StatsCards Component
 * Renders role-specific metrics cards for the Dashboard.
 */
export const StatsCards = React.memo(({ role, stats, mintedCount, factoryCount, shippedCount, inventoryCount, incomingCount, salesCount, ownedCount }) => {
  if (role === 'Manufacturer') {
    return (
      <div className="stats-container animate-slide-up">
        <div className="stat-box glass-panel">
          <div className="stat-icon-wrapper blue">
            <Factory size={20} />
          </div>
          <div className="stat-details">
            <h4>Total Minted Twins</h4>
            <h2>{mintedCount}</h2>
          </div>
        </div>
        <div className="stat-box glass-panel">
          <div className="stat-icon-wrapper green">
            <Package size={20} />
          </div>
          <div className="stat-details">
            <h4>Factory Stock</h4>
            <h2>{factoryCount}</h2>
          </div>
        </div>
        <div className="stat-box glass-panel">
          <div className="stat-icon-wrapper red">
            <Send size={20} />
          </div>
          <div className="stat-details">
            <h4>Shipped / Circulating</h4>
            <h2>{shippedCount}</h2>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'Retailer' || role === 'Seller') {
    return (
      <div className="stats-container animate-slide-up">
        <div className="stat-box glass-panel">
          <div className="stat-icon-wrapper blue">
            <ShoppingCart size={20} />
          </div>
          <div className="stat-details">
            <h4>{role === 'Seller' ? 'Consignment Stock' : 'In-Store Inventory'}</h4>
            <h2>{inventoryCount}</h2>
          </div>
        </div>
        <div className="stat-box glass-panel">
          <div className="stat-icon-wrapper green">
            <Package size={20} />
          </div>
          <div className="stat-details">
            <h4>{role === 'Seller' ? 'Incoming Consignments' : 'Incoming Shipments'}</h4>
            <h2>{incomingCount}</h2>
          </div>
        </div>
        <div className="stat-box glass-panel">
          <div className="stat-icon-wrapper red">
            <Award size={20} />
          </div>
          <div className="stat-details">
            <h4>{role === 'Seller' ? 'Successful Resales' : 'Verified Sales'}</h4>
            <h2>{salesCount}</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-container animate-slide-up">
      <div className="stat-box glass-panel">
        <div className="stat-icon-wrapper blue">
          <Award size={20} />
        </div>
        <div className="stat-details">
          <h4>My Wardrobe Assets</h4>
          <h2>{ownedCount}</h2>
        </div>
      </div>
      <div className="stat-box glass-panel">
        <div className="stat-icon-wrapper green">
          <CheckCircle size={20} />
        </div>
        <div className="stat-details">
          <h4>Scan Verifications</h4>
          <h2>{stats.total}</h2>
        </div>
      </div>
      <div className="stat-box glass-panel">
        <div className="stat-icon-wrapper red">
          <Shield size={20} />
        </div>
        <div className="stat-details">
          <h4>Authenticity Rating</h4>
          <h2>100%</h2>
        </div>
      </div>
    </div>
  );
});

StatsCards.displayName = 'StatsCards';
