import React, { useState } from 'react';
import { QrCode, Plus, Download, Loader, AlertTriangle, Cpu, Radio, ShieldCheck, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import blockchainService from '../services/blockchainService';
import { productService } from '../services/productService';
import ipfsService from '../services/ipfsService';
import { BRANDS } from '../constants';

function GenerateQR() {
  const { user } = useAuth();
  const [productDetails, setProductDetails] = useState({
    model: '',
    brand: 'Aura Paris',
    batch: ''
  });
  
  const [isMinting, setIsMinting] = useState(false);
  const [mintingStatus, setMintingStatus] = useState('');
  const [error, setError] = useState('');
  const [generatedQR, setGeneratedQR] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [pendingSyncData, _setPendingSyncData] = useState(() => {
    try {
      const saved = localStorage.getItem('pm_pending_mint_sync');
      if (saved) {
        const parsed = JSON.parse(saved);
        // If the cached transaction hash is missing or corrupted, clear it to allow fresh minting
        if (!parsed.blockchainHash) {
          localStorage.removeItem('pm_pending_mint_sync');
          return null;
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  const setPendingSyncData = (data) => {
    _setPendingSyncData(data);
    try {
      if (data) {
        localStorage.setItem('pm_pending_mint_sync', JSON.stringify(data));
      } else {
        localStorage.removeItem('pm_pending_mint_sync');
      }
    } catch (e) {
      console.error('Failed to update localStorage pending sync', e);
    }
  };

  // NFC Simulation States
  const [, setIsNfcScanning] = useState(false);
  const [nfcStatus, setNfcStatus] = useState('idle'); // 'idle', 'scanning', 'bound'
  const [nfcTagId, setNfcTagId] = useState('');

  // Role-based access check
  if (!user || (user.role !== 'Manufacturer' && user.role !== 'Admin')) {
    return <Navigate to="/dashboard" replace />;
  }

  const createQrImage = async (id) => {
    const verifyUrl = `${window.location.origin}/verify?id=${encodeURIComponent(id)}`;
    const dataUrl = await QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#09090a', light: '#ffffff' }
    });
    setQrDataUrl(dataUrl);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl || !generatedQR) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `PureMark-${generatedQR}-QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const simulateNfcBinding = () => {
    setIsNfcScanning(true);
    setNfcStatus('scanning');
    
    setTimeout(() => {
      setIsNfcScanning(false);
      setNfcStatus('bound');
      const tagId = 'NFC-' + Math.floor(100000 + Math.random() * 900000).toString() + '-AURA';
      setNfcTagId(tagId);
    }, 3000);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!productDetails.model || !productDetails.batch) return;
    
    setIsMinting(true);
    setError('');
    setGeneratedQR(null);
    setQrDataUrl('');
    setPendingSyncData(null);
    
    try {
      setMintingStatus('Connecting to MetaMask wallet...');
      const connection = await blockchainService.initialize();
      
      if (!connection.connected) {
        setMintingStatus('Requesting wallet connection...');
        await blockchainService.connectWallet();
      }

      const randomHex = Math.floor(Math.random() * 16777215).toString(16).toUpperCase();
      const year = new Date().getFullYear();
      const generatedId = `PRD-${randomHex}-${year}`;
      
      setMintingStatus('Uploading rich product details & batch metadata to IPFS...');
      const metadata = {
        productId: generatedId,
        brand: productDetails.brand,
        model: productDetails.model,
        batch: productDetails.batch,
        nfcTagId: nfcTagId || 'N/A',
        mintedBy: blockchainService.account || user.walletAddress || '0xManufacturerAddress',
        timestamp: new Date().toISOString()
      };
      
      const ipfsHash = await ipfsService.pinMetadata(metadata);

      setMintingStatus('Awaiting manufacturer cryptographic signature in MetaMask...');
      const txHash = await blockchainService.registerProductOnChain(generatedId, ipfsHash);
      
      const syncParams = {
        productId: generatedId,
        name: productDetails.model,
        brand: productDetails.brand,
        productHash: ipfsHash,
        manufacturer: blockchainService.account || user.walletAddress || '0xManufacturerAddress',
        currentOwner: blockchainService.account || user.walletAddress || '0xManufacturerAddress',
        isAuthentic: true,
        blockchainHash: txHash
      };
      setPendingSyncData(syncParams);

      setMintingStatus('Synchronizing verified product metadata with database registry...');
      await productService.createProduct(syncParams);

      await createQrImage(generatedId);
      setPendingSyncData(null);
      setGeneratedQR(generatedId);
      setMintingStatus('');
    } catch (err) {
      console.error('Minting failed:', err);
      setError(err.message || 'Verification / registration failed during minting.');
    } finally {
      setIsMinting(false);
    }
  };

  const handleRetrySync = async () => {
    if (!pendingSyncData) return;
    setIsMinting(true);
    setError('');
    setMintingStatus('Retrying database registry synchronization...');
    try {
      await productService.createProduct(pendingSyncData);
      await createQrImage(pendingSyncData.productId);
      setGeneratedQR(pendingSyncData.productId);
      setPendingSyncData(null);
      setMintingStatus('');
    } catch (err) {
      console.error('Database sync retry failed:', err);
      setError(`Database synchronization failed again: ${err.message || 'Please try again.'}`);
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <div className="verification-wrapper animate-fade-in">
      <div className="verification-header">
        <h1>Generate QR Codes</h1>
        <p>Mint new product digital twins and generate NFC/QR links.</p>
      </div>

      <div className="verification-container">
        <div className="verify-card glass-panel animate-slide-up">
          {error && (
            <div className="fake-alert-box animate-fade-in">
              <AlertTriangle size={18} color="#f87171" style={{ flexShrink: 0 }} />
              <div>
                <strong>Action Execution Error</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {pendingSyncData ? (
            <div className="modal-retry-container">
              <AlertTriangle size={32} className="gold-icon animate-pulse" style={{ margin: '0 auto 1rem' }} />
              <h3 className="text-gold" style={{ marginBottom: '0.75rem' }}>Blockchain Write Succeeded!</h3>
              <p className="modal-retry-desc">
                Your smart contract transaction has mined successfully on the blockchain ledger.<br />
                However, the backend database synchronization failed due to a network drop.<br />
                <strong>Do not submit the transaction again.</strong> Click the button below to retry indexer sync.
              </p>
              <button 
                type="button" 
                onClick={handleRetrySync} 
                className="btn btn-primary"
                style={{ display: 'inline-flex', gap: '0.5rem' }}
              >
                <Cpu size={16} /> Sync Database Registry
              </button>
            </div>
          ) : isMinting ? (
            <div className="modal-loading-container">
              <Loader size={32} className="spinner gold-icon" style={{ margin: '0 auto 1.5rem' }} />
              <h4>Minting Digital Twin...</h4>
              <p className="text-muted">{mintingStatus}</p>
            </div>
          ) : (
            <form onSubmit={handleGenerate} className="verify-form">
              <div className="form-group">
                <label className="form-label">Brand</label>
                <input
                  type="text"
                  list="luxury-brands-list"
                  className="form-input"
                  value={productDetails.brand}
                  onChange={(e) => setProductDetails({ ...productDetails, brand: e.target.value })}
                  placeholder="e.g. Aura Paris"
                  required
                />
                <datalist id="luxury-brands-list">
                  <option value="Aura Paris" />
                  {BRANDS.map((b) => (
                    <option key={b.prefix} value={b.brand} />
                  ))}
                </datalist>
              </div>
              <div className="form-group">
                <label className="form-label">Product Model</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Classic Noir Flap" 
                  value={productDetails.model}
                  onChange={(e) => setProductDetails({...productDetails, model: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Batch / Production Run</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. BATCH-04-2024" 
                  value={productDetails.batch}
                  onChange={(e) => setProductDetails({...productDetails, batch: e.target.value})}
                  required 
                />
              </div>

              {/* Simulated NFC Tag Binding Section */}
              <div className="form-group" style={{ margin: '2rem 0', padding: '1.5rem', background: 'rgba(255,255,255,0.005)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Cpu className="gold-icon" size={16} />
                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>Physical NFC / RFID Tag Binding</h4>
                  </div>
                  {nfcStatus === 'bound' && (
                    <span className="inventory-status-pill status-authentic">
                      <ShieldCheck size={12} /> Bound
                    </span>
                  )}
                </div>

                {nfcStatus === 'idle' && (
                  <div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: '1.45', fontWeight: 300 }}>Associate a physical RFID/NFC tag embedded in the handbag structure with its digital twin.</p>
                    <button type="button" onClick={simulateNfcBinding} className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.45rem 1rem' }}>
                      Scan &amp; Bind NFC Tag
                    </button>
                  </div>
                )}

                {nfcStatus === 'scanning' && (
                  <div className="nfc-scanning-panel">
                    <div className="nfc-scanner-circle" style={{ width: '64px', height: '64px' }}>
                      <Radio size={24} className="gold-icon animate-pulse" />
                      <div className="nfc-radar-sweep"></div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--gold-primary)', margin: 0, fontWeight: 500 }}>Awaiting physical NFC chip signal...</p>
                  </div>
                )}

                {nfcStatus === 'bound' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                    <div>
                      <span className="text-muted">Tag Signature ID:</span>
                      <strong className="font-mono text-gold" style={{ marginLeft: '0.5rem' }}>{nfcTagId}</strong>
                    </div>
                    <button type="button" onClick={simulateNfcBinding} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>
                      Re-bind Tag
                    </button>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary w-100 mt-4 flex-center-gap">
                <Plus size={16} /> Generate Digital Twin
              </button>
            </form>
          )}

          {generatedQR && (
            <div className="generated-result animate-slide-up" style={{ marginTop: '2.5rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '2rem' }}>
              <h3 className="text-gold" style={{ marginBottom: '1rem', fontWeight: 600 }}>Successfully Minted!</h3>
              <div style={{ background: '#fff', padding: '1rem', display: 'inline-block', borderRadius: '12px', marginBottom: '1.5rem' }}>
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={`QR Code for ${generatedQR}`} style={{ width: '180px', height: '180px', display: 'block' }} />
                ) : (
                  <QrCode size={140} color="#000" />
                )}
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <span className="text-muted">Product ID: </span>
                <span className="font-mono text-gold" style={{ fontSize: '1.1rem', fontWeight: '600' }}>{generatedQR}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column' }}>
                <button type="button" onClick={handleDownloadQR} className="btn btn-outline w-100 flex-center-gap">
                  <Download size={14} /> Download QR Assets
                </button>
                <Link to={`/verify?id=${encodeURIComponent(generatedQR)}`} className="btn btn-primary w-100 flex-center-gap">
                  <ExternalLink size={14} /> Verify Minted Product
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GenerateQR;
