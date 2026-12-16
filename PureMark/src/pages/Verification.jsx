import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QrCode, Search, CheckCircle, ShieldAlert, Loader, Package, AlertCircle, Radio, Cpu } from 'lucide-react';
import { historyService } from '../services/historyService';
import { productService } from '../services/productService';
import blockchainService from '../services/blockchainService';
import ipfsService from '../services/ipfsService';
import './Verification.css';

function extractProductId(rawInput) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('id=')) {
      const url = trimmed.startsWith('http') ? new URL(trimmed) : new URL(`http://dummy.local/${trimmed.replace(/^\//, '')}`);
      const idParam = url.searchParams.get('id');
      if (idParam) return idParam.trim().toUpperCase();
    }
  } catch {
    // Fallback to raw trimmed string
  }
  return trimmed.toUpperCase();
}

function Verification() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [productId, setProductId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyingStatus, setVerifyingStatus] = useState('');
  const [result, setResult] = useState(null); // null, 'authentic', 'fake'
  const [errorMsg, setErrorMsg] = useState('');
  const [verifiedProduct, setVerifiedProduct] = useState(null);
  
  // NFC tab states
  const [activeTab, setActiveTab] = useState('manual'); // 'manual', 'nfc'
  const [isNfcScanning, setIsNfcScanning] = useState(false);
  const [nfcStatusText, setNfcStatusText] = useState('');

  // IPFS Metadata States
  const [ipfsMetadata, setIpfsMetadata] = useState(null);

  const handleVerify = useCallback(async (e, idToVerify = productId, overrideMethod = null) => {
    if (e) e.preventDefault();
    const cleanId = extractProductId(idToVerify);
    if (!cleanId) return;

    setProductId(cleanId);
    setResult(null);
    setErrorMsg('');
    setVerifiedProduct(null);
    setIpfsMetadata(null);
    setIsVerifying(true);

    const method = overrideMethod || (activeTab === 'nfc' ? 'NFC Chip Scan' : 'Manual Entry');

    try {
      setVerifyingStatus('Reading cryptographic records from smart contract...');
      const onChainData = await blockchainService.verifyProductOnChain(cleanId);
      
      if (!onChainData.isAuthentic) {
        setResult('fake');
        setErrorMsg('This Product ID is not registered on the blockchain ledger.');
        setIsVerifying(false);
        await historyService.addHistoryRecord({
          serial: cleanId,
          method: method,
          result: 'Fake'
        });
        return;
      }

      setVerifyingStatus('Resolving metadata dynamically from decentralized IPFS Gateway...');
      const ipfsData = await ipfsService.getMetadata(onChainData.productHash);
      setIpfsMetadata(ipfsData);

      setVerifyingStatus('Synchronizing and matching metadata records with indexer...');
      const verifyResult = await productService.verifyProduct(cleanId, method);

      if (verifyResult.result === 'Authentic' && verifyResult.product) {
        setResult('authentic');
        setVerifiedProduct({
          ...verifyResult.product,
          currentOwner: onChainData.currentOwner,
          productHash: onChainData.productHash
        });
      } else {
        setResult('fake');
        setErrorMsg('Discrepancy detected: Blockchain ID exists, but database metadata could not be verified or authenticity was revoked.');
      }
    } catch (err) {
      console.error('Verification error:', err);
      setResult('fake');
      setErrorMsg(err.message || 'Verification failed due to connectivity / Web3 issue.');
    } finally {
      setIsVerifying(false);
      setVerifyingStatus('');
    }
  }, [activeTab, productId]);

  useEffect(() => {
    const queryId = searchParams.get('id');
    if (queryId) {
      const clean = extractProductId(queryId);
      setProductId(clean);
      handleVerify(null, clean, 'QR Code Scan');
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const startNfcScan = () => {
    setIsNfcScanning(true);
    setNfcStatusText('Searching for physical NFC/RFID chip signature...');
    
    const targetId = extractProductId(productId) || 'PRD-8X9B-2023';
    
    setTimeout(() => {
      setNfcStatusText('Reading encrypted structural memory segments...');
      setTimeout(() => {
        setIsNfcScanning(false);
        setNfcStatusText('');
        setProductId(targetId);
        handleVerify(null, targetId, 'NFC Chip Scan');
      }, 1500);
    }, 1500);
  };

  const handleQRScan = () => {
    setProductId('PRD-8X9B-2023');
    handleVerify(null, 'PRD-8X9B-2023', 'QR Code Scan');
  };

  const resetVerification = () => {
    setProductId('');
    setResult(null);
    setErrorMsg('');
    setVerifiedProduct(null);
    setIpfsMetadata(null);
    setActiveTab('manual');
    if (searchParams.get('id')) {
      setSearchParams({});
    }
  };

  return (
    <div className="verification-wrapper animate-fade-in">
      <div className="verification-header">
        <h1>Product Verification</h1>
        <p>Ensure the authenticity of your luxury asset.</p>
      </div>

      <div className="verification-container">
        {!isVerifying && !result && (
          <div className="verify-card glass-panel animate-slide-up">
            
            {/* Tabs for scanning mode */}
            <div className="verify-tabs-wrapper">
              <button 
                onClick={() => setActiveTab('manual')} 
                className={`verify-tab-btn ${activeTab === 'manual' ? 'active' : ''}`}
              >
                QR Scan / Serial Entry
              </button>
              <button 
                onClick={() => setActiveTab('nfc')} 
                className={`verify-tab-btn ${activeTab === 'nfc' ? 'active' : ''}`}
              >
                Physical NFC Chip Scan
              </button>
            </div>

            {activeTab === 'manual' ? (
              <>
                <div className="qr-scan-option" onClick={handleQRScan}>
                  <div className="qr-icon-wrapper">
                    <QrCode size={36} className="gold-icon" />
                  </div>
                  <h3>Scan QR Code</h3>
                  <p>Tap to simulate scanning a product tag</p>
                </div>

                <div className="divider">
                  <span>OR</span>
                </div>

                <form onSubmit={(e) => handleVerify(e)} className="verify-form">
                  <label className="form-label">Enter Product Serial Number</label>
                  <div className="input-group">
                    <Search className="input-icon" size={16} />
                    <input 
                      type="text" 
                      className="form-input with-icon" 
                      placeholder="e.g. PRD-8X9B-2023" 
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-100 mt-4">
                    Verify Now
                  </button>
                </form>
              </>
            ) : (
              <div className="nfc-scan-layout">
                {isNfcScanning ? (
                  <div className="nfc-scanning-panel animate-fade-in">
                    <div className="nfc-scanner-circle">
                      <Radio size={36} className="gold-icon animate-pulse" />
                      <div className="nfc-radar-sweep"></div>
                    </div>
                    <h3 className="text-gold">Holographic Tag Reader Active</h3>
                    <p className="text-muted">{nfcStatusText}</p>
                  </div>
                ) : (
                  <div className="nfc-idle-panel">
                    <Radio size={64} className="gold-icon" style={{ margin: '0 auto 1rem', display: 'block', opacity: 0.7 }} />
                    <h3>Ready for NFC Verification</h3>
                    <p className="nfc-idle-desc">
                      Place your smartphone's NFC reader flush against the handbag's lining structure to authenticate.
                    </p>
                    <button type="button" onClick={startNfcScan} className="btn btn-primary w-100 flex-center-gap">
                      <Cpu size={16} /> Tap to Scan Physical NFC
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {isVerifying && (
          <div className="loading-card glass-panel animate-fade-in">
            <div className="spinner-wrapper">
              <Loader size={48} className="spinner gold-icon" />
            </div>
            <h2>Querying Blockchain Ledger...</h2>
            <p className="text-muted">{verifyingStatus}</p>
            <div className="progress-bar">
              <div className="progress-fill"></div>
            </div>
          </div>
        )}

        {result === 'authentic' && verifiedProduct && (
          <div className="result-card authentic glass-panel animate-slide-up">
            
            <div className="detail-row" style={{ justifyContent: 'center', border: 'none' }}>
              <span className="inventory-status-pill status-authentic" style={{ marginRight: '0.5rem' }}>
                ✓ Ledger Authenticated
              </span>
              <span className="inventory-status-pill status-stock">
                ✓ IPFS Metadata Resolved
              </span>
            </div>

            <div className="result-icon">
              <CheckCircle size={64} color="#4ade80" />
            </div>
            
            <h2 className="success-text">Triple-Verified Authentic</h2>
            <p className="result-desc">
              Handbag cryptographic record, decentralized IPFS file structures, and off-chain logistics indexes match 100% successfully.
            </p>
            
            <div className="product-details">
              <div className="detail-row">
                <span className="detail-label">Product ID:</span>
                <span className="detail-value font-mono">{verifiedProduct.productId}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Brand:</span>
                <span className="detail-value">{verifiedProduct.brand}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Model:</span>
                <span className="detail-value">{verifiedProduct.name}</span>
              </div>
              
              {ipfsMetadata && (
                <>
                  <div className="detail-row">
                    <span className="detail-label">Production Batch:</span>
                    <span className="detail-value font-mono">{ipfsMetadata.batch}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Bound NFC Tag ID:</span>
                    <span className="detail-value font-mono">{ipfsMetadata.nfcTagId}</span>
                  </div>
                </>
              )}

              <div className="detail-row">
                <span className="detail-label">Current Owner:</span>
                <span className="detail-value font-mono" style={{ color: 'var(--gold-primary)' }}>
                  {verifiedProduct.currentOwner}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">IPFS Gateway Link:</span>
                <a 
                  href={`https://gateway.pinata.cloud/ipfs/${verifiedProduct.productHash}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="detail-value font-mono" 
                  style={{ color: '#60a5fa', textDecoration: 'underline' }}
                >
                  {verifiedProduct.productHash.substring(0, 15)}...
                </a>
              </div>
              <div className="detail-row">
                <span className="detail-label">Manufactured:</span>
                <span className="detail-value">
                  {new Date(verifiedProduct.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="result-actions">
              <Link 
                to="/transparency" 
                state={{ 
                  verified: true, 
                  product: { 
                    id: verifiedProduct.productId, 
                    brand: verifiedProduct.brand, 
                    model: verifiedProduct.name,
                    blockchainHash: verifiedProduct.blockchainHash,
                    currentOwner: verifiedProduct.currentOwner,
                    productHash: verifiedProduct.productHash
                  } 
                }} 
                className="btn btn-primary w-100 flex-center-gap"
              >
                <Package size={16} /> View Transparency Details
              </Link>
              <button onClick={resetVerification} className="btn btn-outline w-100 mt-3">
                Verify Another Product
              </button>
            </div>
          </div>
        )}

        {result === 'fake' && (
          <div className="result-card fake glass-panel animate-slide-up">
            <div className="result-icon error-pulse">
              <ShieldAlert size={64} color="#f87171" />
            </div>
            <h2 className="error-text">Verification Failed</h2>
            <p className="result-desc">
              {errorMsg || 'Warning: This product ID does not exist on the blockchain ledger or the cryptographic signature is invalid.'}
            </p>
            
            <div className="fake-alert-box">
              <AlertCircle size={20} color="#f87171" style={{ flexShrink: 0 }} />
              <div>
                <strong>Counterfeit / Tamper Risk Detected</strong>
                <p>Further tracking and ownership transfer for this item have been blocked to protect the ecosystem.</p>
              </div>
            </div>

            <div className="result-actions">
              <button onClick={resetVerification} className="btn btn-outline w-100">
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Verification;
