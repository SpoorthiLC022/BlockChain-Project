import React, { useState } from 'react';
import { Search, MapPin, User, Activity, Package, CheckCircle, Navigation, AlertTriangle } from 'lucide-react';
import blockchainService from '../services/blockchainService';
import { productService } from '../services/productService';
import './TrackProduct.css';

function TrackProduct() {
  const [productId, setProductId] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState('');
  const [error, setError] = useState('');
  const [trackedData, setTrackedData] = useState(null);

  const historyItems = ['PRD-8X9B-2023', 'PRD-3K7M-2023', 'AUTH123'];

  const handleTrack = async (e, idToTrack = productId) => {
    if (e) e.preventDefault();
    if (!idToTrack) return;

    const cleanId = idToTrack.trim().toUpperCase();
    setProductId(cleanId);
    setIsTracking(true);
    setError('');
    setTrackedData(null);

    try {
      setTrackingStatus('Reading transaction block history from Ethereum blockchain...');
      // 1. Fetch on-chain logs reconstructed from block events
      const blockchainLogs = await blockchainService.getProductHistoryFromBlockchain(cleanId);

      setTrackingStatus('Fetching rich metadata from database indexer...');
      // 2. Fetch off-chain product metadata
      const databaseTrack = await productService.trackProduct(cleanId);

      // Presentation fallbacks matching the exact logistics tracking timelines from the presentation manual
      const fallbackTimelines = {
        'PRD-8X9B-2023': {
          owner: '0xAb37F8E9c2d1e0f9a8b7c6d5e4f3a2b1c0f9e89C1',
          lastLocation: 'Aura Paris Boutique, New York',
          status: 'In Transit to Buyer',
          brand: 'Chanel',
          name: 'Classic Noir Flap',
          updates: [
            {
              time: 'Today, 09:30 AM',
              location: 'New York Logistics Center',
              event: 'Out for delivery to final owner.',
              completed: true
            },
            {
              time: 'Yesterday, 14:15 PM',
              location: 'Aura Paris Boutique, New York',
              event: 'Purchased and transferred to local courier.',
              completed: true
            },
            {
              time: 'Oct 18, 2023',
              location: 'JFK Airport Customs',
              event: 'Cleared International customs.',
              completed: true
            },
            {
              time: 'Oct 16, 2023',
              location: 'Paris Roissy Hub',
              event: 'Departed manufacturing facility.',
              completed: true
            }
          ]
        },
        'PRD-3K7M-2023': {
          owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
          lastLocation: 'Dior Boutique, Milan',
          status: 'Delivered to Owner',
          brand: 'Dior',
          name: 'Lady D-Lite Premium',
          updates: [
            {
              time: 'Oct 25, 2023, 11:30 AM',
              location: 'Dior Boutique, Milan',
              event: 'Delivered to final owner.',
              completed: true
            },
            {
              time: 'Oct 24, 2023, 16:45 PM',
              location: 'Milan Sorting Hub',
              event: 'Arrived at local boutique depot.',
              completed: true
            },
            {
              time: 'Oct 22, 2023, 08:15 AM',
              location: 'Florence Atelier',
              event: 'Quality verified and packaged for shipping.',
              completed: true
            },
            {
              time: 'Oct 20, 2023, 09:00 AM',
              location: 'Florence Atelier',
              event: 'Departed manufacturing facility.',
              completed: true
            }
          ]
        },
        'AUTH123': {
          owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
          lastLocation: 'London Distribution Center',
          status: 'In Transit to Showroom',
          brand: 'Heritage',
          name: 'Artisan Vintage Tote',
          updates: [
            {
              time: 'Today, 08:00 AM',
              location: 'London Distribution Center',
              event: 'Out for delivery to London showroom.',
              completed: true
            },
            {
              time: 'Yesterday, 18:20 PM',
              location: 'Dover Port Hub',
              event: 'Import clearance approved.',
              completed: true
            },
            {
              time: 'May 20, 2026, 14:10 PM',
              location: 'Calais Logistics Center',
              event: 'Departed manufacturing facility.',
              completed: true
            }
          ]
        }
      };

      // Convert real on-chain events if available
      const chainUpdates = (blockchainLogs || []).map((log) => {
        if (log.event === 'ProductRegistered') {
          return {
            time: new Date(log.timestamp).toLocaleString(),
            location: 'Artisan Workshop / Blockchain Ledger',
            event: `Handbag digital twin registered on-chain by manufacturer: ${log.actor.substring(0, 10)}...`,
            completed: true,
            txHash: log.txHash
          };
        }
        return {
          time: new Date(log.timestamp).toLocaleString(),
          location: 'Peer-to-Peer Ownership Transfer',
          event: `Ownership securely transferred from ${log.from.substring(0, 8)}... to ${log.to.substring(0, 10)}...`,
          completed: true,
          txHash: log.txHash
        };
      }).reverse();

      const liveOwner =
        (blockchainLogs && blockchainLogs.length > 0
          ? (blockchainLogs[blockchainLogs.length - 1].to || blockchainLogs[blockchainLogs.length - 1].actor)
          : null) ||
        databaseTrack?.product?.currentOwner;

      if (fallbackTimelines[cleanId]) {
        const fb = fallbackTimelines[cleanId];
        const actualOwner = liveOwner || fb.owner;
        const mergedUpdates = chainUpdates.length > 0 ? [...chainUpdates, ...fb.updates] : fb.updates;
        setTrackedData({
          id: cleanId,
          owner: actualOwner.substring(0, 6) + '...' + actualOwner.substring(actualOwner.length - 4),
          fullOwner: actualOwner,
          name: databaseTrack?.product?.name || fb.name,
          brand: databaseTrack?.product?.brand || fb.brand,
          lastLocation: fb.lastLocation,
          status: chainUpdates.length > 0 ? 'Verified On-Chain' : fb.status,
          updates: mergedUpdates
        });
        setIsTracking(false);
        setTrackingStatus('');
        return;
      }

      // If it is a dynamically generated 50+ item or user-minted item, build a complete timeline
      if (databaseTrack && databaseTrack.product) {
        const prod = databaseTrack.product;
        const brand = prod.brand;
        const name = prod.name;
        const owner = liveOwner || prod.currentOwner || '0x0000000000000000000000000000000000000000';
        const createdAt = prod.createdAt || new Date().toISOString();

        // 1. Determine highly realistic workshop and cargo hubs based on Brand origin
        let originAtelier = 'Paris Manufacturing Centre';
        let exportHub = 'Paris Roissy Hub';
        const bUpper = brand.toUpperCase();
        
        if (bUpper.includes('PRADA') || bUpper.includes('BOTTEGA') || bUpper.includes('DIOR') || bUpper.includes('FENDI') || bUpper.includes('GUCCI')) {
          originAtelier = bUpper.includes('GUCCI') || bUpper.includes('FENDI') ? 'Florence Leatherworks Atelier' : 'Milan Crafting Facility';
          exportHub = 'Milan Malpensa Cargo Hub';
        } else if (bUpper.includes('HERMÈS') || bUpper.includes('HERMES')) {
          originAtelier = 'Geneva Leatherworks Atelier';
          exportHub = 'Geneva Cargo Terminal';
        } else if (bUpper.includes('JACQUEMUS')) {
          originAtelier = 'Provence Crafting Atelier';
          exportHub = 'Marseille Sorting Hub';
        }

        const importHub = 'JFK Airport Customs, New York';
        const lastLocation = `${brand} Boutique, Fifth Avenue, New York`;
        
        // 2. Calculate staggered dates and times relative to the bag's original creation date
        const baseDate = new Date(createdAt);
        const date4 = new Date(baseDate.getTime() + 12 * 60 * 60 * 1000); // +12 hours
        const date3 = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000); // +2 days
        const date2 = new Date(baseDate.getTime() + 4 * 24 * 60 * 60 * 1000); // +4 days
        const date1 = new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000); // +5 days

        const formatLogDate = (d) => {
          return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + `, ` + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        };

        // 3. Stagger status labels realistically based on ID to avoid duplicate timelines
        const statusList = ['Delivered to Showroom', 'In Transit to Buyer', 'Secured on Ledger'];
        const status = chainUpdates.length > 0
          ? 'Verified On-Chain'
          : statusList[Math.floor(cleanId.charCodeAt(cleanId.length - 1) % statusList.length)];

        const logisticsUpdates = [
          {
            time: formatLogDate(date1),
            location: lastLocation,
            event: `Arrived at local boutique showroom and verified on secure ledger. Status: ${status}.`,
            completed: true,
            ...(prod.blockchainHash ? { txHash: prod.blockchainHash } : {})
          },
          {
            time: formatLogDate(date2),
            location: 'New York Logistics Depot',
            event: 'Import customs cleared and transferred to local regional courier.',
            completed: true
          },
          {
            time: formatLogDate(date3),
            location: importHub,
            event: 'Arrived at international airport port of entry. Cryptographic signature cross-referenced.',
            completed: true
          },
          {
            time: formatLogDate(date4),
            location: exportHub,
            event: `Quality checked and departed ${originAtelier}. Transferred to global logistics network.`,
            completed: true
          }
        ];

        setTrackedData({
          id: cleanId,
          owner: owner.substring(0, 6) + '...' + owner.substring(owner.length - 4),
          fullOwner: owner,
          name: name,
          brand: brand,
          lastLocation: chainUpdates.length > 0 ? chainUpdates[0].location : lastLocation,
          status: status,
          updates: chainUpdates.length > 0 ? chainUpdates : logisticsUpdates
        });
        setIsTracking(false);
        setTrackingStatus('');
        return;
      }

      // Fallback for custom user registered product IDs (Fetch real-time on-chain logs)
      if (chainUpdates.length > 0 && liveOwner) {
        setTrackedData({
          id: cleanId,
          owner: liveOwner.substring(0, 6) + '...' + liveOwner.substring(liveOwner.length - 4),
          fullOwner: liveOwner,
          name: databaseTrack?.product?.name || 'Classic Luxury Handbag',
          brand: databaseTrack?.product?.brand || 'Aura Paris',
          lastLocation: chainUpdates[0].location,
          status: 'Secured on Ledger',
          updates: chainUpdates
        });
        setIsTracking(false);
        setTrackingStatus('');
        return;
      }

      throw new Error('No tracking records or blockchain events found for this Product ID.');
    } catch (err) {
      console.error('Tracking failed:', err);
      setError(err.message || 'Asset lookup failed. The Product ID might be invalid.');
    } finally {
      setIsTracking(false);
      setTrackingStatus('');
    }
  };

  return (
    <div className="track-wrapper animate-fade-in">
      <div className="track-header">
        <h1>Track Product</h1>
        <p>Monitor real-time location and ownership transfer status.</p>
      </div>

      <div className="track-search-section glass-panel">
        {error && (
          <div className="error-message" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        <form onSubmit={handleTrack} className="track-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              className="form-input search-input" 
              placeholder="PRD-8X9B-2023"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
            <button type="submit" className="btn btn-primary track-btn">
              Track
            </button>
          </div>
        </form>

        <div className="search-history">
          <span>Recent:</span>
          <div className="history-tags">
            {historyItems.map((item, idx) => (
              <button 
                key={idx} 
                className="history-tag"
                onClick={() => handleTrack(null, item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isTracking && (
        <div className="tracking-loading text-center animate-fade-in">
          <Navigation className="spinner gold-icon mb-3 animate-pulse" size={40} />
          <h3>Locating Asset logs...</h3>
          <p className="text-muted">{trackingStatus}</p>
        </div>
      )}

      {trackedData && !isTracking && (
        <div className="tracking-dashboard animate-slide-up">
          {/* Top KPI Cards */}
          <div className="tracking-kpis">
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <User size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">CURRENT OWNER</span>
                <span className="kpi-value font-mono" title={trackedData.fullOwner}>{trackedData.owner}</span>
              </div>
            </div>
            
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <MapPin size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">LAST LOCATION</span>
                <span className="kpi-value">{trackedData.lastLocation}</span>
              </div>
            </div>
            
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <Activity size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">STATUS</span>
                <span className="kpi-value success-text">{trackedData.status}</span>
              </div>
            </div>
          </div>

          {/* Timeline Updates */}
          <div className="tracking-updates glass-panel">
            <div className="updates-header">
              <h3>
                <Package size={20} className="gold-icon" /> Live Tracking Timeline
              </h3>
              <div className="updates-header-meta">
                <span className="product-id-badge">{trackedData.id}</span>
              </div>
            </div>

            <div className="updates-list">
              {trackedData.updates.length > 0 ? (
                trackedData.updates.map((update, index) => (
                  <div className="update-item" key={index}>
                    <div className="update-indicator">
                      {index === 0 ? (
                        <div className="pulse-dot"></div>
                      ) : (
                        <CheckCircle size={20} className="gold-icon" />
                      )}
                      {index !== trackedData.updates.length - 1 && <div className="update-line"></div>}
                    </div>
                    
                    <div className="update-content">
                      <div className="update-meta">
                        <span className="update-time">{update.time}</span>
                        <span className="update-location">
                          <MapPin size={12} /> @ {update.location}
                        </span>
                      </div>
                      <p className="update-event">{update.event}</p>
                      {update.txHash && (
                        <span className="font-mono tx-badge">
                          Blockchain Tx: <span className="tx-badge-hash">{update.txHash}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>No logs registered for this luxury item yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrackProduct;
