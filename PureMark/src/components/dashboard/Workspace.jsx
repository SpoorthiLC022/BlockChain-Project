import React from 'react';
import { Loader, Send, ShoppingCart, Check, RefreshCw, Award, CheckCircle } from 'lucide-react';

/**
 * Workspace Component
 * Renders role-specific workspace lists, tabs, and actions (shipping, sales, acceptance).
 */
export const Workspace = React.memo(({
  role,
  walletAddress,
  activeTab,
  setActiveTab,
  isLoadingProducts,
  isAccepting,
  acceptStatus,
  factoryStock = [],
  mintedProducts = [],
  retailerInventory = [],
  incomingShipments = [],
  retailerSales = [],
  ownedProducts = [],
  onOpenTransfer,
  onAcceptShipment,
  onSyncLedger
}) => {

  if (isLoadingProducts) {
    return (
      <div className="workspace-empty-container glass-panel">
        <Loader className="spinner gold-icon animate-pulse" size={32} />
        <p>Synchronizing with smart contracts &amp; database indices...</p>
      </div>
    );
  }

  if (role === 'Manufacturer') {
    return (
      <div className="activity-section glass-panel animate-slide-up">
        <div className="activity-header-flex-col">
          <div className="dashboard-header-flex">
            <h3>Manufacturer Workspace</h3>
            <button onClick={onSyncLedger} className="btn btn-outline sync-ledger-btn">
              <RefreshCw size={12} /> Sync Ledger
            </button>
          </div>
          
          <div className="tabs-wrapper">
            <button className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>
              Factory Inventory ({factoryStock.length})
            </button>
            <button className={`tab-btn ${activeTab === 'registry' ? 'active' : ''}`} onClick={() => setActiveTab('registry')}>
              Global Mint History ({mintedProducts.length})
            </button>
          </div>
        </div>

        {activeTab === 'inventory' ? (
          factoryStock.length > 0 ? (
            <div className="inventory-grid">
              {factoryStock.map((prod) => (
                <div key={prod.productId} className="glass-panel inventory-card">
                  <div className="inventory-card-header">
                    <span className="font-mono text-gold">{prod.productId}</span>
                    <span className="inventory-status-pill status-factory">In Factory</span>
                  </div>
                  <div className="inventory-card-title">
                    <h4>{prod.name}</h4>
                    <p>{prod.brand}</p>
                  </div>
                  <button 
                    onClick={() => onOpenTransfer(prod)} 
                    className="btn btn-outline inventory-card-btn"
                  >
                    <Send size={12} /> Ship to Retailer
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="workspace-empty-container">
              <p>No active inventory in factory. Tap "Mint Digital Twin" in quick actions to register a new handbag!</p>
            </div>
          )
        ) : (
          <div className="table-responsive">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Model</th>
                  <th>Brand</th>
                  <th>IPFS Metadata Hash</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mintedProducts.map((prod) => (
                  <tr key={prod.productId}>
                    <td className="font-mono">{prod.productId}</td>
                    <td>{prod.name}</td>
                    <td>{prod.brand}</td>
                    <td className="text-muted font-mono">{(prod.productHash || '').substring(0, 15)}...</td>
                    <td>
                      <span className={`inventory-status-pill ${(prod.currentOwner || '').toLowerCase() === (walletAddress || '').toLowerCase() ? 'status-factory' : 'status-stock'}`}>
                        {(prod.currentOwner || '').toLowerCase() === (walletAddress || '').toLowerCase() ? 'In Factory' : 'In Circulation'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (role === 'Retailer' || role === 'Seller') {
    return (
      <div className="activity-section glass-panel animate-slide-up">
        <div className="activity-header-flex-col">
          <div className="dashboard-header-flex">
            <h3>{role === 'Seller' ? 'Seller Workspace' : 'Retailer Workspace'}</h3>
            <button onClick={onSyncLedger} className="btn btn-outline sync-ledger-btn">
              <RefreshCw size={12} /> Sync Ledger
            </button>
          </div>
          
          <div className="tabs-wrapper">
            <button className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>
              {role === 'Seller' ? 'Consignment Stock' : 'Store Inventory'} ({retailerInventory.length})
            </button>
            <button className={`tab-btn ${activeTab === 'incoming' ? 'active' : ''}`} onClick={() => setActiveTab('incoming')}>
              {role === 'Seller' ? 'Incoming Consignments' : 'Incoming Shipments'} ({incomingShipments.length})
            </button>
            <button className={`tab-btn ${activeTab === 'sales' ? 'active' : ''}`} onClick={() => setActiveTab('sales')}>
              {role === 'Seller' ? 'Successful Resales' : 'Verified Sales'} ({retailerSales.length})
            </button>
          </div>
        </div>

        {activeTab === 'inventory' ? (
          retailerInventory.length > 0 ? (
            <div className="inventory-grid">
              {retailerInventory.map((prod) => (
                <div key={prod.productId} className="glass-panel inventory-card">
                  <div className="inventory-card-header">
                    <span className="font-mono text-gold">{prod.productId}</span>
                    <span className="inventory-status-pill status-stock">In Stock</span>
                  </div>
                  <div className="inventory-card-title">
                    <h4>{prod.name}</h4>
                    <p>{prod.brand}</p>
                  </div>
                  <button 
                    onClick={() => onOpenTransfer(prod)} 
                    className="btn btn-outline inventory-card-btn"
                  >
                    <ShoppingCart size={12} /> {role === 'Seller' ? 'Complete Resale' : 'Sell to Customer'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="workspace-empty-container">
              <p>{role === 'Seller' ? 'No active consignment stock currently held. Select "Incoming Consignments" to receive handbags!' : 'No inventory currently held in your store. Select "Incoming Shipments" to receive products!'}</p>
            </div>
          )
        ) : activeTab === 'incoming' ? (
          incomingShipments.length > 0 ? (
            <div className="incoming-list">
              {isAccepting && (
                <div className="incoming-loader-panel">
                  <Loader className="spinner gold-icon" size={16} />
                  {acceptStatus}
                </div>
              )}
              {incomingShipments.map((prod) => (
                <div key={prod.productId} className="glass-panel incoming-card">
                  <div className="incoming-card-details">
                    <span className="font-mono text-gold">{prod.productId}</span>
                    <h4>{prod.name}</h4>
                    <p>{prod.brand} • {role === 'Seller' ? 'Owner consignment' : 'Manufacturer batch'}</p>
                  </div>
                  <button 
                    onClick={() => onAcceptShipment(prod)}
                    disabled={isAccepting}
                    className="btn btn-primary inventory-card-btn"
                  >
                    <Check size={14} /> {role === 'Seller' ? 'Accept Consignment' : 'Receive In-Store'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="workspace-empty-container">
              <p>{role === 'Seller' ? 'No incoming consignments from customers at this moment.' : 'No incoming shipments from manufacturers.'}</p>
            </div>
          )
        ) : (
          <div className="table-responsive">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Model</th>
                  <th>Brand</th>
                  <th>{role === 'Seller' ? 'Transferred To' : 'Sold To'}</th>
                  <th>Authentication</th>
                </tr>
              </thead>
              <tbody>
                {retailerSales.map((prod) => (
                  <tr key={prod.productId}>
                    <td className="font-mono">{prod.productId}</td>
                    <td>{prod.name}</td>
                    <td>{prod.brand}</td>
                    <td className="font-mono text-muted">{prod.currentOwner}</td>
                    <td>
                      <span className="status-badge authentic">
                        <CheckCircle size={12} /> Secured
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="activity-section glass-panel animate-slide-up">
      <div className="activity-header">
        <h3>My Luxury Digital Wardrobe</h3>
        <span className="text-muted">Decentralized Digital Twins</span>
      </div>

      {ownedProducts.length > 0 ? (
        <div className="inventory-grid">
          {ownedProducts.map((prod) => (
            <div key={prod.productId} className="glass-panel inventory-card">
              <div className="inventory-card-header">
                <span className="font-mono text-gold">{prod.productId}</span>
                <span className="inventory-status-pill status-authentic">Authentic</span>
              </div>
              <div className="inventory-card-title">
                <h4>{prod.name}</h4>
                <p>{prod.brand}</p>
              </div>
              <button 
                onClick={() => onOpenTransfer(prod)} 
                className="btn btn-outline inventory-card-btn"
              >
                <Send size={12} /> Resell / Transfer
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="workspace-empty-container">
          <Award className="gold-icon" size={36} />
          <p>
            {walletAddress 
              ? 'Your wardrobe is currently empty. Connect the wallet that purchased luxury products, or input a Product ID in "Verify Handbag" to search records.' 
              : 'Please click "Connect Wallet" in the top navbar to automatically sync your luxury items from the blockchain ledger!'}
          </p>
        </div>
      )}
    </div>
  );
});

Workspace.displayName = 'Workspace';
