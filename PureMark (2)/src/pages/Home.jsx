import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Search, Link as LinkIcon, QrCode, Smartphone, CheckCircle, Lock, Database, Clock } from 'lucide-react';
import './Home.css';

function Home() {
  return (
    <div className="home-container animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>PureMark – Trust the Authentic</h1>
          <p className="subtitle">Blockchain-powered luxury handbag authentication</p>
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-outline">Sign Up</Link>
          </div>
        </div>
      </section>

      {/* Alternating Image + Description Sections */}
      <section className="alternating-sections">
        {/* Section 1 */}
        <div className="alt-row">
          <div className="alt-image glass-panel flex-center">
            <Smartphone size={80} className="gold-icon" />
            <div className="floating-badge"><CheckCircle size={20} /> Verified</div>
          </div>
          <div className="alt-text">
            <h2>Authenticity Verification</h2>
            <p>Instantly confirm the legitimacy of your luxury handbag with a simple tap. Our NFC-enabled digital twins are cryptographically secured on the blockchain, ensuring your investment is 100% genuine and protected against fraud.</p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="alt-row reverse">
          <div className="alt-image glass-panel flex-center">
            <Search size={80} className="gold-icon" />
            <div className="floating-badge"><LinkIcon size={20} /> Provenance</div>
          </div>
          <div className="alt-text">
            <h2>Supply Chain Transparency</h2>
            <p>Trace the entire lifecycle of your asset. From artisan craftsmanship and ethical sourcing of materials to distribution and retail, every step is immutably recorded. Total transparency, woven into the fabric of luxury.</p>
          </div>
        </div>

        {/* Section 3 */}
        <div className="alt-row">
          <div className="alt-image glass-panel flex-center">
            <Lock size={80} className="gold-icon" />
            <div className="floating-badge"><ShieldCheck size={20} /> Secure</div>
          </div>
          <div className="alt-text">
            <h2>Anti-Counterfeit Protection</h2>
            <p>Counterfeiters cannot replicate a cryptographic signature. Our multi-layered security protocol binds the physical item to its digital certificate, rendering forgery mathematically impossible and securing the secondary market.</p>
          </div>
        </div>
      </section>

      {/* QR Code Feature Section */}
      <section className="qr-section glass-panel">
        <div className="qr-content">
          <h2>Seamless Verification via QR & NFC</h2>
          <p>Verifying authenticity has never been easier. No specialized hardware required.</p>
          <div className="qr-steps">
            <div className="qr-step">
              <Smartphone className="gold-icon" size={32} />
              <h4>1. Scan</h4>
              <p>Tap your smartphone to the hidden NFC chip or scan the unique QR code.</p>
            </div>
            <div className="qr-step">
              <Database className="gold-icon" size={32} />
              <h4>2. Query</h4>
              <p>The app instantly queries the decentralized blockchain network.</p>
            </div>
            <div className="qr-step">
              <CheckCircle className="gold-icon" size={32} />
              <h4>3. Confirm</h4>
              <p>View the verifiable digital certificate and ownership history.</p>
            </div>
          </div>
        </div>
        <div className="qr-visual flex-center">
          <div className="qr-mockup">
            <QrCode size={120} className="gold-icon" />
            <div className="scan-line"></div>
          </div>
        </div>
      </section>

      {/* Looping Video Section */}
      <section className="video-section">
        <div className="video-header">
          <h2>Experience the Future of Authentication</h2>
        </div>
        <div className="video-wrapper glass-panel">
          <video autoPlay loop muted playsInline className="promo-video">
            {/* Using a placeholder video URL. In production, this would be the actual product video. */}
            <source src="https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid-features-section">
        <div className="grid-features">
          <div className="grid-feature-card glass-panel">
            <Database className="feature-icon" size={32} />
            <h3>Immutable Records</h3>
            <p>Data stored on the blockchain cannot be altered or deleted.</p>
          </div>
          <div className="grid-feature-card glass-panel">
            <Clock className="feature-icon" size={32} />
            <h3>Real-time Verification</h3>
            <p>Instant cryptographic proof of authenticity anywhere, anytime.</p>
          </div>
          <div className="grid-feature-card glass-panel">
            <Search className="feature-icon" size={32} />
            <h3>Supply Chain Transparency</h3>
            <p>Auditable trail from raw materials to the final consumer.</p>
          </div>
          <div className="grid-feature-card glass-panel">
            <ShieldCheck className="feature-icon" size={32} />
            <h3>Luxury Authentication</h3>
            <p>The ultimate standard for high-end fashion and accessories.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
