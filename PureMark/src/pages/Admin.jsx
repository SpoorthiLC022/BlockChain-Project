import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Package, Activity, AlertTriangle, Settings, ShieldCheck, PauseCircle, PlayCircle, UserPlus, UserMinus, Search } from 'lucide-react';
import { productService } from '../services/productService';
import { historyService } from '../services/historyService';
import blockchainService from '../services/blockchainService';

function Admin() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({ totalProducts: 0, authenticProducts: 0, flaggedProducts: 0, totalScans: 0 });
  const [contractState, setContractState] = useState({ connected: false, contractAddress: '', adminAddress: null, isPaused: false });
  const [manufacturerInput, setManufacturerInput] = useState('');
  const [checkAddress, setCheckAddress] = useState('');
  const [checkResult, setCheckResult] = useState(null);
  const [txLoading, setTxLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const loadAdminData = useCallback(async () => {
    try {
      const [products, history, chainState] = await Promise.all([
        productService.getAllProducts(),
        historyService.getHistory(),
        blockchainService.getContractAdminState()
      ]);

      const authenticCount = products.filter(p => p.isAuthentic !== false).length;
      const flaggedCount = products.length - authenticCount;

      setMetrics({
        totalProducts: products.length,
        authenticProducts: authenticCount,
        flaggedProducts: flaggedCount,
        totalScans: history.length
      });
      setContractState(chainState);
    } catch (err) {
      console.error('Failed to load admin metrics:', err);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!user || user.role !== 'Manufacturer') {
    return <Navigate to="/dashboard" replace />;
  }

  const ensureWalletReady = async () => {
    const status = await blockchainService.initialize();
    if (!status.connected) {
      await blockchainService.connectWallet();
    }
  };

  const handleTogglePause = async () => {
    setTxLoading(true);
    setStatusMsg({ type: '', text: '' });
    try {
      await ensureWalletReady();
      const txHash = await blockchainService.setPausedOnChain(!contractState.isPaused);
      setStatusMsg({ type: 'success', text: `Contract ${!contractState.isPaused ? 'paused' : 'resumed'} successfully (Tx: ${txHash.substring(0, 12)}...).` });
      await loadAdminData();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to update contract pause state.' });
    } finally {
      setTxLoading(false);
    }
  };

  const handleAddManufacturer = async (e) => {
    e.preventDefault();
    if (!manufacturerInput.trim()) return;
    setTxLoading(true);
    setStatusMsg({ type: '', text: '' });
    try {
      await ensureWalletReady();
      const txHash = await blockchainService.addManufacturerOnChain(manufacturerInput.trim());
      setStatusMsg({ type: 'success', text: `Manufacturer whitelisted (Tx: ${txHash.substring(0, 12)}...).` });
      setManufacturerInput('');
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to whitelist manufacturer.' });
    } finally {
      setTxLoading(false);
    }
  };

  const handleRemoveManufacturer = async () => {
    if (!manufacturerInput.trim()) return;
    setTxLoading(true);
    setStatusMsg({ type: '', text: '' });
    try {
      await ensureWalletReady();
      const txHash = await blockchainService.removeManufacturerOnChain(manufacturerInput.trim());
      setStatusMsg({ type: 'success', text: `Manufacturer removed (Tx: ${txHash.substring(0, 12)}...).` });
      setManufacturerInput('');
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to remove manufacturer.' });
    } finally {
      setTxLoading(false);
    }
  };

  const handleCheckManufacturer = async (e) => {
    e.preventDefault();
    if (!checkAddress.trim()) return;
    setStatusMsg({ type: '', text: '' });
    try {
      const authorized = await blockchainService.checkManufacturerOnChain(checkAddress.trim());
      setCheckResult({ address: checkAddress.trim(), authorized });
    } catch (err) {
      setCheckResult(null);
      setStatusMsg({ type: 'error', text: err.message || 'Failed to query manufacturer status.' });
    }
  };

  return (
    <div className="page-container animate-fade-in" style={{ padding: '2rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Admin Control Center</h1>
        <p>Platform management, live registry metrics, and smart contract governance.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '1rem', borderRadius: '12px' }}>
            <Package size={28} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Registered Digital Twins</h4>
            <h2 style={{ margin: 0 }}>{metrics.totalProducts}</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(74, 222, 128, 0.15)', color: '#4ade80', padding: '1rem', borderRadius: '12px' }}>
            <ShieldCheck size={28} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Authentic Items</h4>
            <h2 style={{ margin: 0 }}>{metrics.authenticProducts}</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--gold-primary)', padding: '1rem', borderRadius: '12px' }}>
            <Activity size={28} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your Audit Scans</h4>
            <h2 style={{ margin: 0 }}>{metrics.totalScans}</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '1rem', borderRadius: '12px' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Flagged / Counterfeit</h4>
            <h2 style={{ margin: 0 }}>{metrics.flaggedProducts}</h2>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Settings size={20} className="gold-icon" />
            <h3 style={{ margin: 0 }}>Smart Contract Governance</h3>
          </div>
          <span className={`status-badge ${contractState.connected ? (contractState.isPaused ? 'fake' : 'authentic') : 'fake'}`}>
            {contractState.connected ? (contractState.isPaused ? 'Contract Paused' : 'Contract Active') : 'RPC Offline'}
          </span>
        </div>

        {statusMsg.text && (
          <div
            className={statusMsg.type === 'error' ? 'error-message' : 'feedback-box success'}
            style={{ marginBottom: '1.5rem' }}
          >
            {statusMsg.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '2rem', fontSize: '0.88rem' }}>
          <div>
            <span className="text-muted">Contract Address:</span>
            <p className="font-mono text-gold" style={{ wordBreak: 'break-all', marginTop: '0.25rem' }}>{contractState.contractAddress || 'Not configured'}</p>
          </div>
          <div>
            <span className="text-muted">On-Chain Admin Wallet:</span>
            <p className="font-mono" style={{ wordBreak: 'break-all', marginTop: '0.25rem' }}>{contractState.adminAddress || 'Connect local node to inspect'}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div>
              <h4 style={{ margin: '0 0 0.25rem' }}>Emergency Circuit Breaker</h4>
              <p className="text-muted" style={{ fontSize: '0.85rem', margin: 0 }}>Pause or resume product registrations and ownership transfers on-chain.</p>
            </div>
            <button
              type="button"
              onClick={handleTogglePause}
              disabled={txLoading || !contractState.connected}
              className="btn btn-outline"
            >
              {contractState.isPaused ? <><PlayCircle size={16} /> Resume Contract</> : <><PauseCircle size={16} /> Pause Contract</>}
            </button>
          </div>

          <form onSubmit={handleAddManufacturer} style={{ display: 'grid', gap: '0.75rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <label className="form-label" style={{ margin: 0 }}>Manage Authorized Manufacturers (Admin Only)</label>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input font-mono"
                style={{ flex: 1, minWidth: '240px' }}
                placeholder="0x... manufacturer wallet address"
                value={manufacturerInput}
                onChange={(e) => setManufacturerInput(e.target.value)}
              />
              <button type="submit" disabled={txLoading || !contractState.connected} className="btn btn-primary">
                <UserPlus size={16} /> Whitelist
              </button>
              <button type="button" onClick={handleRemoveManufacturer} disabled={txLoading || !contractState.connected} className="btn btn-outline">
                <UserMinus size={16} /> Revoke
              </button>
            </div>
          </form>

          <form onSubmit={handleCheckManufacturer} style={{ display: 'grid', gap: '0.75rem' }}>
            <label className="form-label" style={{ margin: 0 }}>Verify Manufacturer Authorization Status</label>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input font-mono"
                style={{ flex: 1, minWidth: '240px' }}
                placeholder="0x... wallet address to inspect"
                value={checkAddress}
                onChange={(e) => setCheckAddress(e.target.value)}
              />
              <button type="submit" disabled={!contractState.connected} className="btn btn-outline">
                <Search size={16} /> Check Status
              </button>
            </div>
            {checkResult && (
              <p style={{ fontSize: '0.88rem', margin: '0.25rem 0 0', color: checkResult.authorized ? '#4ade80' : '#f87171' }}>
                Address <span className="font-mono">{checkResult.address}</span> is {checkResult.authorized ? 'authorized to mint digital twins.' : 'not whitelisted as a manufacturer.'}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Admin;
