import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ShieldCheck, Factory, Truck, Store, UserCheck, ArrowLeft, Search, Loader } from 'lucide-react';
import blockchainService from '../services/blockchainService';
import { productService } from '../services/productService';
import './Transparency.css';

function Transparency() {
  const location = useLocation();
  const stateData = location.state || {};
  const [product, setProduct] = useState(stateData.product || null);
  const [lookupId, setLookupId] = useState(stateData.product?.id || '');
  const [chainLogs, setChainLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadProvenance = useCallback(async (id, initialProduct = null) => {
    const cleanId = (id || '').trim().toUpperCase();
    if (!cleanId) return;

    setLoading(true);
    setError('');
    try {
      const [logs, dbTrack] = await Promise.all([
        blockchainService.getProductHistoryFromBlockchain(cleanId),
        initialProduct ? Promise.resolve(null) : productService.trackProduct(cleanId)
      ]);

      setChainLogs(logs || []);

      if (initialProduct) {
        setProduct(initialProduct);
      } else if (dbTrack?.product) {
        setProduct({
          id: dbTrack.product.productId,
          brand: dbTrack.product.brand,
          model: dbTrack.product.name,
          blockchainHash: dbTrack.product.blockchainHash,
          currentOwner: dbTrack.product.currentOwner,
          productHash: dbTrack.product.productHash
        });
      } else {
        const onChain = await blockchainService.verifyProductOnChain(cleanId);
        if (onChain?.isAuthentic) {
          setProduct({
            id: cleanId,
            brand: 'Verified Luxury Brand',
            model: 'Registered Digital Twin',
            blockchainHash: logs?.[0]?.txHash || '',
            currentOwner: onChain.currentOwner,
            productHash: onChain.productHash
          });
        } else {
          setProduct(null);
          setError(`No verified provenance record found for "${cleanId}".`);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load provenance record.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (stateData.verified && stateData.product?.id) {
      loadProvenance(stateData.product.id, stateData.product);
    }
  }, [stateData.verified, stateData.product, loadProvenance]);

  const handleLookup = (e) => {
    e.preventDefault();
    loadProvenance(lookupId);
  };

  const shortOwner = product?.currentOwner
    ? `${product.currentOwner.substring(0, 6)}...${product.currentOwner.substring(product.currentOwner.length - 4)}`
    : 'N/A';

  const shortTx = product?.blockchainHash
    ? `${product.blockchainHash.substring(0, 10)}...${product.blockchainHash.substring(product.blockchainHash.length - 6)}`
    : 'Anchored On-Chain';

  const timelineEvents = product ? (
    chainLogs.length > 0
      ? chainLogs.map((log, idx) => ({
          id: idx + 1,
          icon: log.event === 'ProductRegistered' ? <Factory size={24} /> : <UserCheck size={24} />,
          title: log.event === 'ProductRegistered' ? 'Blockchain Registration' : 'Ownership Transferred',
          event:
            log.event === 'ProductRegistered'
              ? `Digital twin minted on Ethereum ledger by manufacturer ${log.actor}.`
              : `Cryptographic custody transferred from ${log.from} to ${log.to}.`,
          location: log.event === 'ProductRegistered' ? `${product.brand} Atelier` : 'On-Chain Peer-to-Peer Registry',
          date: new Date(log.timestamp).toLocaleString(),
          status: 'completed',
          hash: log.txHash
        }))
      : [
          {
            id: 1,
            icon: <Factory size={24} />,
            title: 'Manufacturing',
            event: 'Final assembly and quality control completed. NFC chip embedded.',
            location: `${product.brand} Atelier`,
            date: 'Genesis Assembly',
            status: 'completed'
          },
          {
            id: 2,
            icon: <ShieldCheck size={24} />,
            title: 'Blockchain Registration',
            event: 'Digital twin minted on Ethereum network. Cryptographic signature generated.',
            location: 'Smart Contract Registry',
            date: 'Confirmed On-Chain',
            status: 'completed',
            hash: shortTx
          },
          {
            id: 3,
            icon: <Truck size={24} />,
            title: 'Shipping & Distribution',
            event: 'Transferred to secure logistics partner. Cleared international distribution.',
            location: 'Global Distribution Hub',
            date: 'In Custody',
            status: 'completed'
          },
          {
            id: 4,
            icon: <Store size={24} />,
            title: 'Retail Entry',
            event: 'Received and verified at authorized luxury boutique.',
            location: `${product.brand} Flagship Boutique`,
            date: 'Verified',
            status: 'completed'
          },
          {
            id: 5,
            icon: <UserCheck size={24} />,
            title: 'Current Custody',
            event: `Digital certificate held by verified wallet ${shortOwner}.`,
            location: 'Decentralized Ledger',
            date: 'Active',
            status: 'completed'
          }
        ]
  ) : [];

  return (
    <div className="transparency-wrapper animate-fade-in">
      <div className="back-nav">
        <Link to="/verify" className="back-link"><ArrowLeft size={16} /> Back to Verification</Link>
      </div>

      <div className="transparency-header">
        <h1>Supply Chain Transparency</h1>
        <p>Immutable lifecycle record of your authentic luxury asset.</p>
      </div>

      {!product && (
        <div className="glass-panel animate-slide-up" style={{ maxWidth: '640px', margin: '0 auto 2rem' }}>
          <form onSubmit={handleLookup} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="form-input"
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="Enter Product ID (e.g. PRD-8X9B-2023)"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={16} /> {loading ? 'Loading...' : 'Inspect Provenance'}
            </button>
          </form>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>Quick Demo:</span>
            {['PRD-8X9B-2023', 'PRD-3K7M-2023', 'AUTH123'].map((demoId) => (
              <button
                key={demoId}
                type="button"
                className="btn btn-outline"
                style={{ padding: '0.3rem 0.75rem', fontSize: '0.72rem' }}
                onClick={() => {
                  setLookupId(demoId);
                  loadProvenance(demoId);
                }}
              >
                {demoId}
              </button>
            ))}
          </div>
          {error && <p style={{ color: '#f87171', marginTop: '1rem', fontSize: '0.9rem' }}>{error}</p>}
        </div>
      )}

      {loading && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
          <Loader className="spinner gold-icon" size={32} style={{ margin: '0 auto 1rem' }} />
          <p className="text-muted">Querying blockchain provenance records...</p>
        </div>
      )}

      {product && !loading && (
        <>
          {/* Product Details Card */}
          <div className="product-info-card glass-panel animate-slide-up">
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Product Name</span>
                <span className="info-value">{product.model}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Brand</span>
                <span className="info-value gold-text">{product.brand}</span>
              </div>
              <div className="info-item">
                <span className="info-label">IPFS Metadata CID</span>
                <span className="info-value font-mono" title={product.productHash}>
                  {product.productHash ? `${product.productHash.substring(0, 14)}...` : 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Current Owner</span>
                <span className="info-value font-mono" title={product.currentOwner}>Wallet: {shortOwner}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Product ID</span>
                <span className="info-value font-mono">{product.id}</span>
              </div>
            </div>
          </div>

          {/* Vertical Timeline */}
          <div className="timeline-container glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h2>Provenance Lifecycle</h2>
            <div className="timeline">
              {timelineEvents.map((item, index) => (
                <div className={`timeline-item ${item.status}`} key={item.id}>
                  <div className="timeline-marker">
                    <div className="marker-icon">{item.icon}</div>
                    {index !== timelineEvents.length - 1 && <div className="timeline-line"></div>}
                  </div>
                  
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <h3>{item.title}</h3>
                      <span className="timeline-date">{item.date}</span>
                    </div>
                    <p className="timeline-event">{item.event}</p>
                    <p className="timeline-location"><strong>Location:</strong> {item.location}</p>
                    {item.hash && (
                      <p className="timeline-hash">
                        <strong>Tx Hash:</strong> <span className="font-mono">{item.hash}</span>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Transparency;
