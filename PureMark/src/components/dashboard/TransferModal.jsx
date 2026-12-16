import React from 'react';
import { Loader, ArrowRight } from 'lucide-react';

/**
 * TransferModal Component
 * Renders the permanent ownership transfer form or execution status indicators.
 */
export const TransferModal = React.memo(({ 
  role, 
  product, 
  recipientAddress, 
  setRecipientAddress, 
  isTransferring, 
  transferStatus, 
  transferError, 
  transferSuccess, 
  pendingSyncData, 
  onClose, 
  onExecute, 
  onRetrySync 
}) => {
  return (
    <div className="modal-overlay-bg animate-fade-in">
      <div className="glass-panel modal-panel-inner">
        <div className="modal-panel-header">
          <h3>
            {role === 'Manufacturer' ? 'Ship Asset to Retailer' : role === 'Retailer' ? 'Sell Asset to Customer' : 'Transfer Ownership'}
          </h3>
          <span onClick={() => !isTransferring && onClose()} className="modal-close-trigger">&times;</span>
        </div>

        {transferError && <div className="error-message" style={{ marginBottom: '1.5rem' }}>{transferError}</div>}
        {transferSuccess && <div className="feedback-box success animate-fade-in" style={{ marginBottom: '1.5rem', color: '#4ade80' }}>{transferSuccess}</div>}

        {pendingSyncData ? (
          <div className="modal-retry-container">
            <h4 className="text-gold">Blockchain Write Succeeded!</h4>
            <p className="modal-retry-desc">
              The transfer transaction completed on the blockchain.<br />
              However, backend database registry synchronization failed.<br />
              Click the button below to retry indexer sync.
            </p>
            <div className="modal-form-actions">
              <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Close</button>
              <button 
                type="button" 
                onClick={onRetrySync} 
                className="btn btn-primary"
                style={{ flex: 2 }}
              >
                Sync Database Registry
              </button>
            </div>
          </div>
        ) : isTransferring ? (
          <div className="modal-loading-container">
            <Loader className="spinner gold-icon animate-pulse" size={32} />
            <h4>Executing Cryptographic Transfer...</h4>
            <p>{transferStatus}</p>
          </div>
        ) : (
          <form onSubmit={onExecute} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span className="text-muted">Asset:</span>
              <h4>{product.brand} - {product.name}</h4>
              <span className="font-mono text-gold">ID: {product.productId}</span>
            </div>
            <div className="form-group">
              <label className="form-label">
                {role === 'Manufacturer' ? "Retailer's Ethereum Wallet Address" : role === 'Retailer' ? "Customer's Ethereum Wallet Address" : "Recipient's Ethereum Wallet Address"}
              </label>
              <input 
                type="text" 
                className="form-input font-mono" 
                placeholder="e.g. 0x70997970C51812dc3A010C7d01b50e0d17dc79C8" 
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                required
              />
              <small className="text-muted" style={{ marginTop: '0.25rem', display: 'block' }}>
                Warning: Ownership transfer is permanent and immediately recorded on the blockchain ledger.
              </small>
            </div>
            <div className="modal-form-actions">
              <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                Confirm &amp; Sign <ArrowRight size={14} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
});

TransferModal.displayName = 'TransferModal';
