import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { Package, ShieldCheck, Factory, Truck, Store, UserCheck, ArrowLeft } from 'lucide-react';
import './Transparency.css';

function Transparency() {
  const location = useLocation();
  const { verified, product } = location.state || {};

  // If not accessed via successful verification, redirect back to verify page
  if (!verified) {
    return <Navigate to="/verify" replace />;
  }

  // Mock timeline data
  const timelineEvents = [
    {
      id: 1,
      icon: <Factory size={24} />,
      title: 'Manufacturing',
      event: 'Final assembly and quality control completed. NFC chip embedded.',
      location: 'Florence, Italy',
      date: 'Oct 12, 2023 - 10:45 AM',
      status: 'completed'
    },
    {
      id: 2,
      icon: <ShieldCheck size={24} />,
      title: 'Blockchain Registration',
      event: 'Digital twin minted on Ethereum network. Cryptographic signature generated.',
      location: 'Milan Node Server',
      date: 'Oct 13, 2023 - 09:15 AM',
      status: 'completed',
      hash: '0x8f2a...4e21'
    },
    {
      id: 3,
      icon: <Truck size={24} />,
      title: 'Shipping & Distribution',
      event: 'Transferred to secure logistics partner. In transit to retail hub.',
      location: 'Global Distribution Center, Paris',
      date: 'Oct 15, 2023 - 14:30 PM',
      status: 'completed'
    },
    {
      id: 4,
      icon: <Store size={24} />,
      title: 'Retail Entry',
      event: 'Received and verified at flagship boutique.',
      location: 'Aura Paris Boutique, New York',
      date: 'Oct 18, 2023 - 11:00 AM',
      status: 'completed'
    },
    {
      id: 5,
      icon: <UserCheck size={24} />,
      title: 'Purchase & Ownership',
      event: 'Product purchased. Digital certificate transferred to owner wallet.',
      location: 'New York, USA',
      date: 'Oct 20, 2023 - 16:20 PM',
      status: 'completed'
    }
  ];

  return (
    <div className="transparency-wrapper animate-fade-in">
      <div className="back-nav">
        <Link to="/verify" className="back-link"><ArrowLeft size={16} /> Back to Verification</Link>
      </div>

      <div className="transparency-header">
        <h1>Supply Chain Transparency</h1>
        <p>Immutable lifecycle record of your authentic luxury asset.</p>
      </div>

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
            <span className="info-label">Manufacturer</span>
            <span className="info-value">Aura Ateliers</span>
          </div>
          <div className="info-item">
            <span className="info-label">Current Owner</span>
            <span className="info-value">Wallet: 0xAb3...9C1</span>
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
    </div>
  );
}

export default Transparency;
