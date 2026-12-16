import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Search, CheckCircle, XCircle, ShieldAlert, Loader, Package } from 'lucide-react';
import { historyService } from '../services/historyService';
import { productService } from '../services/productService';
import './Verification.css';

function Verification() {
  const [productId, setProductId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState(null); // null, 'authentic', 'fake'

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!productId) return;

    setResult(null);
    setIsVerifying(true);

    const method = productId === 'PRD-8X9B-2023' ? 'QR Scan' : 'Manual Entry';
    const verifyResult = await productService.verifyProduct(productId, method);

    setIsVerifying(false);
    
    if (verifyResult.result === 'Authentic') {
      setResult('authentic');
    } else {
      setResult('fake');
    }

    // Store result in history
    await historyService.addHistoryRecord({
      serial: productId.toUpperCase(),
      method: method,
      result: verifyResult.result
    });
  };

  const handleQRScan = () => {
    setProductId('PRD-8X9B-2023'); // Auto-fill an authentic ID for demo
  };

  const resetVerification = () => {
    setProductId('');
    setResult(null);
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
            <div className="qr-scan-option" onClick={handleQRScan}>
              <div className="qr-icon-wrapper">
                <QrCode size={48} className="gold-icon" />
              </div>
              <h3>Scan QR Code</h3>
              <p>Tap to simulate scanning a product tag</p>
            </div>

            <div className="divider">
              <span>OR</span>
            </div>

            <form onSubmit={handleVerify} className="verify-form">
              <label className="form-label">Enter Product Serial Number</label>
              <div className="input-group">
                <Search className="input-icon" size={20} />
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
          </div>
        )}

        {isVerifying && (
          <div className="loading-card glass-panel animate-fade-in">
            <div className="spinner-wrapper">
              <Loader size={60} className="spinner gold-icon" />
            </div>
            <h2>Querying Blockchain...</h2>
            <p>Validating cryptographic signatures and supply chain history.</p>
            <div className="progress-bar">
              <div className="progress-fill"></div>
            </div>
          </div>
        )}

        {result === 'authentic' && (
          <div className="result-card authentic glass-panel animate-slide-up">
            <div className="result-icon">
              <CheckCircle size={80} color="#4ade80" />
            </div>
            <h2 className="success-text">Authentic Product</h2>
            <p className="result-desc">Cryptographic signature verified successfully on the blockchain.</p>
            
            <div className="product-details">
              <div className="detail-row">
                <span className="detail-label">Product ID:</span>
                <span className="detail-value font-mono">{productId.toUpperCase()}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Brand:</span>
                <span className="detail-value">Aura Paris</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Model:</span>
                <span className="detail-value">Classic Noir Flap</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Manufactured:</span>
                <span className="detail-value">Oct 12, 2023</span>
              </div>
            </div>

            <div className="result-actions">
              <Link 
                to="/transparency" 
                state={{ 
                  verified: true, 
                  product: { id: productId.toUpperCase(), brand: 'Aura Paris', model: 'Classic Noir Flap' } 
                }} 
                className="btn btn-primary w-100 flex-center-gap"
              >
                <Package size={20} /> View Transparency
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
              <ShieldAlert size={80} color="#f87171" />
            </div>
            <h2 className="error-text">Verification Failed</h2>
            <p className="result-desc">Warning: This product ID does not exist on the blockchain ledger or the cryptographic signature is invalid.</p>
            
            <div className="fake-alert-box">
              <XCircle size={24} color="#f87171" />
              <div>
                <strong>Counterfeit Detected</strong>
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
