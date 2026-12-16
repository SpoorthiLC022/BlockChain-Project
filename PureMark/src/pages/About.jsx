import React from 'react';
import { AlertTriangle, Link as ChainLink, Shield, Eye, Lock, Code, Server, Cpu } from 'lucide-react';
import './About.css';

function About() {
  return (
    <div className="about-wrapper animate-fade-in">
      
      {/* Vision Section */}
      <section className="about-hero text-center">
        <h1>Pioneering Trust in Luxury</h1>
        <p className="vision-text">
          Our vision at PureMark is to create a world where authenticity is absolute. 
          We bridge the gap between physical artisanship and digital provenance, 
          ensuring that every luxury asset carries its legacy securely into the future.
        </p>
      </section>

      {/* Problem & Solution */}
      <section className="problem-solution-section">
        <div className="ps-card glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="ps-icon red">
            <AlertTriangle size={32} />
          </div>
          <h2>The Problem</h2>
          <p>
            The global luxury market loses over $30 billion annually to counterfeit goods. 
            Traditional paper certificates and serial numbers are easily forged, leaving consumers 
            vulnerable and damaging brand reputation. The secondary market operates on blind trust, 
            with no reliable way to verify the history of an item.
          </p>
        </div>

        <div className="ps-card glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="ps-icon green">
            <ChainLink size={32} />
          </div>
          <h2>The Solution</h2>
          <p>
            PureMark utilizes decentralized blockchain technology coupled with secure NFC tags. 
            By minting a "Digital Twin" for every physical product, we create a mathematical proof 
            of authenticity that cannot be duplicated or destroyed. Verifying a product takes seconds 
            and guarantees 100% certainty.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="benefits-section">
        <h2 className="section-title text-center">Core Benefits</h2>
        <div className="benefits-grid">
          <div className="benefit-card glass-panel animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Shield size={40} className="gold-icon mb-3" />
            <h3>Trust</h3>
            <p>Eradicate doubt. Whether buying directly from a boutique or the secondary market, mathematical certainty replaces blind trust.</p>
          </div>
          <div className="benefit-card glass-panel animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Eye size={40} className="gold-icon mb-3" />
            <h3>Transparency</h3>
            <p>Access the complete, unalterable history of your asset. Track its journey from raw material sourcing to artisan assembly.</p>
          </div>
          <div className="benefit-card glass-panel animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <Lock size={40} className="gold-icon mb-3" />
            <h3>Security</h3>
            <p>Smart contracts secure the ownership title. Transferring a bag transfers its digital certificate, making stolen goods impossible to resell.</p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="tech-stack-section glass-panel animate-slide-up" style={{ animationDelay: '0.6s' }}>
        <h2 className="section-title text-center">The Technology Stack</h2>
        <div className="tech-grid">
          <div className="tech-item">
            <Code size={32} className="gold-icon" />
            <h4>React Frontend</h4>
            <p>A lightning-fast, modern web interface ensuring a seamless user experience.</p>
          </div>
          <div className="tech-item">
            <Server size={32} className="gold-icon" />
            <h4>Web3 Integration</h4>
            <p>Direct interaction with decentralized networks via Ethers.js and Web3 protocols.</p>
          </div>
          <div className="tech-item">
            <Cpu size={32} className="gold-icon" />
            <h4>Smart Contracts</h4>
            <p>Immutable logic deployed on Ethereum/Polygon to handle ownership and provenance.</p>
          </div>
        </div>
      </section>

    </div>
  );
}

export default About;
