import React, { useReducer, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { historyService } from '../services/historyService';
import { productService } from '../services/productService';
import blockchainService from '../services/blockchainService';
import usePersistentState from '../hooks/usePersistentState';
import { MANUFACTURER_WALLET } from '../constants';
import { StatsCards } from '../components/dashboard/StatsCards';
import { QuickActions } from '../components/dashboard/QuickActions';
import { TransferModal } from '../components/dashboard/TransferModal';
import { Workspace } from '../components/dashboard/Workspace';
import { User, Mail, Shield, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import './Dashboard.css';

const initialState = {
  recentActivities: [],
  stats: { total: 0, authentic: 0, fake: 0 },
  walletAddress: '',
  allProducts: [],
  isLoadingProducts: false,
  activeTab: 'inventory',
  
  // Modal / transfer action states
  activeTransferProduct: null,
  recipientAddress: '',
  isTransferring: false,
  transferStatus: '',
  transferError: '',
  transferSuccess: '',
  
  // Accept shipment state
  isAccepting: false,
  acceptStatus: '',
  acceptError: ''
};

function dashboardReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoadingProducts: true };
    case 'FETCH_SUCCESS':
      return { 
        ...state, 
        isLoadingProducts: false,
        allProducts: action.payload.allProducts,
        recentActivities: action.payload.recentActivities,
        stats: action.payload.stats,
        walletAddress: action.payload.walletAddress
      };
    case 'FETCH_FAILURE':
      return { ...state, isLoadingProducts: false };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'TRANSFER_OPEN':
      return { 
        ...state, 
        activeTransferProduct: action.payload,
        recipientAddress: '',
        transferError: '',
        transferSuccess: '',
        transferStatus: ''
      };
    case 'TRANSFER_CLOSE':
      return { ...state, activeTransferProduct: null };
    case 'SET_RECIPIENT':
      return { ...state, recipientAddress: action.payload };
    case 'TRANSFER_START':
      return { 
        ...state, 
        isTransferring: true, 
        transferStatus: action.payload,
        transferError: '',
        transferSuccess: ''
      };
    case 'TRANSFER_SUCCESS':
      return { 
        ...state, 
        isTransferring: false, 
        transferSuccess: action.payload,
        transferStatus: ''
      };
    case 'TRANSFER_FAILURE':
      return { 
        ...state, 
        isTransferring: false, 
        transferError: action.payload,
        transferStatus: ''
      };
    case 'ACCEPT_START':
      return { ...state, isAccepting: true, acceptStatus: action.payload, acceptError: '' };
    case 'ACCEPT_ERROR':
      return { ...state, isAccepting: false, acceptStatus: '', acceptError: action.payload };
    case 'ACCEPT_END':
      return { ...state, isAccepting: false, acceptStatus: '' };
    default:
      return state;
  }
}

function Dashboard() {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  const [pendingSyncData, setPendingSyncData] = usePersistentState('pm_pending_transfer_sync', null);

  const {
    recentActivities,
    stats,
    walletAddress,
    allProducts,
    isLoadingProducts,
    activeTab,
    activeTransferProduct,
    recipientAddress,
    isTransferring,
    transferStatus,
    transferError,
    transferSuccess,
    isAccepting,
    acceptStatus,
    acceptError
  } = state;

  const currentRole = user?.role || 'Customer';

  // Memoized filters to completely eliminate redundant recalculations on every render frame
  const ownedProducts = useMemo(() => {
    if (!walletAddress) return [];
    const target = walletAddress.toLowerCase();
    return allProducts.filter(p => (p.currentOwner || '').toLowerCase() === target);
  }, [allProducts, walletAddress]);

  const factoryStock = useMemo(() => {
    if (!walletAddress) return [];
    const target = walletAddress.toLowerCase();
    return allProducts.filter(p => (p.currentOwner || '').toLowerCase() === target);
  }, [allProducts, walletAddress]);

  const shippedProducts = useMemo(() => {
    if (!walletAddress) return [];
    const target = walletAddress.toLowerCase();
    return allProducts.filter(p => (p.currentOwner || '').toLowerCase() !== target);
  }, [allProducts, walletAddress]);

  const retailerInventory = useMemo(() => {
    if (!walletAddress) return [];
    const target = walletAddress.toLowerCase();
    return allProducts.filter(p => (p.currentOwner || '').toLowerCase() === target);
  }, [allProducts, walletAddress]);

  const incomingShipments = useMemo(() => {
    const manufacturerWallet = MANUFACTURER_WALLET.toLowerCase();
    return allProducts.filter(p => (p.currentOwner || '').toLowerCase() === manufacturerWallet && p.isAuthentic);
  }, [allProducts]);

  const retailerSales = useMemo(() => {
    if (!walletAddress) return [];
    const manufacturerWallet = MANUFACTURER_WALLET.toLowerCase();
    const walletAddressLower = walletAddress.toLowerCase();
    return allProducts.filter(p => {
      const owner = (p.currentOwner || '').toLowerCase();
      return owner !== walletAddressLower && owner !== manufacturerWallet;
    });
  }, [allProducts, walletAddress]);

  const fetchData = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const history = await historyService.getHistory();
      const statsData = await historyService.getStats();

      let activeWallet = '';
      try {
        if (blockchainService.isMetaMaskInstalled()) {
          const status = await blockchainService.initialize();
          if (status && status.connected) {
            activeWallet = status.account;
          } else if (user && user.walletAddress) {
            activeWallet = user.walletAddress;
          }
        } else if (user && user.walletAddress) {
          activeWallet = user.walletAddress;
        }
      } catch (walletErr) {
        console.warn('Silent warning: Failed to initialize wallet in dashboard:', walletErr);
        if (user && user.walletAddress) {
          activeWallet = user.walletAddress;
        }
      }

      const allProds = await productService.getAllProducts();

      dispatch({
        type: 'FETCH_SUCCESS',
        payload: {
          allProducts: allProds,
          recentActivities: history.slice(0, 4),
          stats: statsData,
          walletAddress: activeWallet
        }
      });
    } catch (err) {
      console.error("Dashboard mount error:", err);
      dispatch({ type: 'FETCH_FAILURE' });
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Sync MetaMask state changes dynamically using Ethers listeners
  useEffect(() => {
    if (blockchainService.isMetaMaskInstalled()) {
      const unsubscribe = blockchainService.onAccountChanged((newAccount) => {
        console.log("MetaMask account changed Reactively in Dashboard:", newAccount);
        fetchData();
      });
      return unsubscribe;
    }
  }, [fetchData]);

  const handleOpenTransfer = useCallback((product) => {
    dispatch({ type: 'TRANSFER_OPEN', payload: product });
    setPendingSyncData(null);
  }, [setPendingSyncData]);

  const handleCloseTransfer = useCallback(() => {
    dispatch({ type: 'TRANSFER_CLOSE' });
  }, []);

  const handleSetRecipient = useCallback((val) => {
    dispatch({ type: 'SET_RECIPIENT', payload: val });
  }, []);

  const handleExecuteTransfer = useCallback(async (e) => {
    e.preventDefault();
    if (!activeTransferProduct || !recipientAddress) return;

    dispatch({ type: 'TRANSFER_START', payload: 'Requesting owner cryptographic transfer signature via MetaMask...' });
    setPendingSyncData(null);

    try {
      await blockchainService.transferOwnershipOnChain(
        activeTransferProduct.productId,
        recipientAddress
      );

      const syncParams = {
        productId: activeTransferProduct.productId,
        recipientAddress: recipientAddress
      };
      setPendingSyncData(syncParams);

      dispatch({ type: 'TRANSFER_START', payload: 'Registering ownership change with central database indexer...' });
      await productService.transferOwnership(
        syncParams.productId,
        syncParams.recipientAddress
      );

      setPendingSyncData(null);
      dispatch({ type: 'TRANSFER_SUCCESS', payload: `Successfully transferred ownership to ${recipientAddress.substring(0, 6)}...!` });
      
      await fetchData();
      
      setTimeout(() => {
        dispatch({ type: 'TRANSFER_CLOSE' });
      }, 3000);
    } catch (err) {
      console.error("Transfer error:", err);
      dispatch({ type: 'TRANSFER_FAILURE', payload: err.message || "Failed to execute on-chain transfer." });
    }
  }, [activeTransferProduct, recipientAddress, fetchData, setPendingSyncData]);

  const handleAcceptShipment = useCallback(async (product) => {
    if (!walletAddress) {
      dispatch({ type: 'ACCEPT_ERROR', payload: 'Please connect your MetaMask Retailer wallet first!' });
      return;
    }
    
    dispatch({ type: 'ACCEPT_START', payload: `Initiating cryptographic transfer of ${product.productId}...` });
    try {
      await blockchainService.transferOwnershipOnChain(
        product.productId,
        walletAddress
      );

      dispatch({ type: 'ACCEPT_START', payload: 'Updating store registry and logistics records...' });
      await productService.transferOwnership(product.productId, walletAddress);

      await fetchData();
      dispatch({ type: 'ACCEPT_END' });
    } catch (err) {
      console.error("Error accepting shipment:", err);
      dispatch({ type: 'ACCEPT_ERROR', payload: err.message || "Acceptance failed. Ensure your wallet has gas fees or is connected." });
    }
  }, [walletAddress, fetchData]);

  const handleRetrySync = useCallback(async () => {
    if (!pendingSyncData) return;
    dispatch({ type: 'TRANSFER_START', payload: 'Retrying backend database ownership sync...' });
    try {
      await productService.transferOwnership(
        pendingSyncData.productId,
        pendingSyncData.recipientAddress
      );
      dispatch({ type: 'TRANSFER_SUCCESS', payload: `Successfully synchronized ownership change with the backend database!` });
      setPendingSyncData(null);
      
      await fetchData();
      
      setTimeout(() => {
        dispatch({ type: 'TRANSFER_CLOSE' });
      }, 3000);
    } catch (err) {
      console.error("Database sync retry failed:", err);
      dispatch({ type: 'TRANSFER_FAILURE', payload: `Database sync failed again: ${err.message || 'Please try again.'}` });
    }
  }, [pendingSyncData, fetchData, setPendingSyncData]);

  return (
    <div className="dashboard-wrapper animate-fade-in">
      <div className="dashboard-header-flex">
        <div>
          <h1>Dashboard</h1>
          <p>Secure logistics workspace powered by Ethereum layers &amp; IPFS storage.</p>
        </div>
        <div className="role-badge-container">
          <Shield size={14} className="gold-icon animate-pulse" />
          <span>{currentRole} Portal</span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Profile & Actions */}
        <div className="dashboard-sidebar">
          {/* User Profile Card */}
          <div className="profile-card glass-panel animate-slide-up">
            <div className="profile-avatar">
              <User size={32} className="gold-icon" />
            </div>
            <div className="profile-info">
              <h3>{user?.name || 'Guest User'}</h3>
              <p className="profile-role"><Shield size={12} /> {currentRole}</p>
              {user?.email && <p className="profile-email"><Mail size={12} /> {user.email}</p>}
              {walletAddress && (
                <p className="profile-wallet-address font-mono">
                  Wallet: {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
                </p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <QuickActions role={currentRole} />
          
          {/* Visual Presentation testing helper */}
          <div className="glass-panel presentation-guide-box">
            <h4 className="presentation-guide-title">💡 Presentation Mode Guide</h4>
            <p className="presentation-guide-desc">
              Switch accounts in MetaMask to test supply chain steps:
              <br /><strong>Account #0:</strong> Manufacturer (Mints digital twins &amp; ships)
              <br /><strong>Account #1:</strong> Retailer (Receives incoming, registers inventory, sells)
              <br /><strong>Account #2:</strong> Customer (Decentralized ownership wallet)
            </p>
          </div>
        </div>

        {/* Right Column: Stats & Activity */}
        <div className="dashboard-main">
          <StatsCards
            role={currentRole}
            stats={stats}
            mintedCount={allProducts.length}
            factoryCount={factoryStock.length}
            shippedCount={shippedProducts.length}
            inventoryCount={retailerInventory.length}
            incomingCount={incomingShipments.length}
            salesCount={retailerSales.length}
            ownedCount={ownedProducts.length}
          />

          {acceptError && (
            <div className="error-message" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <AlertCircle size={16} />
              <span>{acceptError}</span>
            </div>
          )}

          <Workspace
            role={currentRole}
            walletAddress={walletAddress}
            activeTab={activeTab}
            setActiveTab={(tab) => dispatch({ type: 'SET_TAB', payload: tab })}
            isLoadingProducts={isLoadingProducts}
            isAccepting={isAccepting}
            acceptStatus={acceptStatus}
            factoryStock={factoryStock}
            mintedProducts={allProducts}
            retailerInventory={retailerInventory}
            incomingShipments={incomingShipments}
            retailerSales={retailerSales}
            ownedProducts={ownedProducts}
            onOpenTransfer={handleOpenTransfer}
            onAcceptShipment={handleAcceptShipment}
            onSyncLedger={fetchData}
          />

          {/* Recent Scan History */}
          <div className="activity-section glass-panel animate-slide-up">
            <div className="activity-header">
              <h3>Recent Audit History</h3>
              <Link to="/history" className="view-all-link">View All Logs</Link>
            </div>
            
            <div className="table-responsive">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Scan Method</th>
                    <th>Status Check</th>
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
                          {(activity.result || activity.status) === 'Authentic' ? <CheckCircle size={12} /> : <XCircle size={12} />}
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
        </div>
      </div>

      {/* Transfer Ownership Modal Overlay */}
      {activeTransferProduct && (
        <TransferModal
          role={currentRole}
          product={activeTransferProduct}
          recipientAddress={recipientAddress}
          setRecipientAddress={handleSetRecipient}
          isTransferring={isTransferring}
          transferStatus={transferStatus}
          transferError={transferError}
          transferSuccess={transferSuccess}
          pendingSyncData={pendingSyncData}
          onClose={handleCloseTransfer}
          onExecute={handleExecuteTransfer}
          onRetrySync={handleRetrySync}
        />
      )}
    </div>
  );
}

export default Dashboard;
