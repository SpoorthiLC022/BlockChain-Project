import React, { useState } from 'react';
import { Search, MapPin, User, Activity, Package, ArrowRight, CheckCircle, Navigation } from 'lucide-react';
import './TrackProduct.css';

function TrackProduct() {
  const [productId, setProductId] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [trackedData, setTrackedData] = useState(null);

  const historyItems = ['PRD-8X9B-2023', 'PRD-3K7M-2023', 'AUTH123'];

  const handleTrack = (e, idToTrack = productId) => {
    if (e) e.preventDefault();
    if (!idToTrack) return;

    setProductId(idToTrack);
    setIsTracking(true);
    setTrackedData(null);

    // Simulate API fetch delay
    setTimeout(() => {
      setIsTracking(false);
      // Mock tracking data
      setTrackedData({
        id: idToTrack.toUpperCase(),
        owner: '0xAb3...9C1',
        lastLocation: 'Aura Paris Boutique, New York',
        status: 'In Transit to Buyer',
        updates: [
          { time: 'Today, 09:30 AM', location: 'New York Logistics Center', event: 'Out for delivery to final owner.', completed: true },
          { time: 'Yesterday, 14:15 PM', location: 'Aura Paris Boutique, New York', event: 'Purchased and transferred to local courier.', completed: true },
          { time: 'Oct 18, 2023', location: 'JFK Airport Customs', event: 'Cleared international customs.', completed: true },
          { time: 'Oct 16, 2023', location: 'Paris Roissy Hub', event: 'Departed manufacturing facility.', completed: true }
        ]
      });
    }, 1500);
  };

  return (
    <div className="track-wrapper animate-fade-in">
      <div className="track-header">
        <h1>Track Product</h1>
        <p>Monitor real-time location and ownership transfer status.</p>
      </div>

      <div className="track-search-section glass-panel">
        <form onSubmit={handleTrack} className="track-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              className="form-input search-input" 
              placeholder="Enter Product ID (e.g. PRD-8X9B-2023)"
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
          <Navigation className="spinner gold-icon mb-3" size={40} style={{ margin: '0 auto 1rem' }} />
          <h3>Locating Asset...</h3>
          <p className="text-muted">Querying decentralized logistics network.</p>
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
                <span className="kpi-label">Current Owner</span>
                <span className="kpi-value font-mono">{trackedData.owner}</span>
              </div>
            </div>
            
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <MapPin size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">Last Location</span>
                <span className="kpi-value">{trackedData.lastLocation}</span>
              </div>
            </div>
            
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <Activity size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">Status</span>
                <span className="kpi-value success-text">{trackedData.status}</span>
              </div>
            </div>
          </div>

          {/* Timeline Updates */}
          <div className="tracking-updates glass-panel">
            <div className="updates-header">
              <h3><Package size={20} className="gold-icon" /> Live Tracking Timeline</h3>
              <span className="product-id-badge">{trackedData.id}</span>
            </div>

            <div className="updates-list">
              {trackedData.updates.map((update, index) => (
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
                      <span className="update-location"><MapPin size={14} /> {update.location}</span>
                    </div>
                    <p className="update-event">{update.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrackProduct;
