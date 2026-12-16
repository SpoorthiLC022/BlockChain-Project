import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Smartphone, CheckCircle, 
  Lock, ChevronRight, FileCheck, Layers, 
  ArrowRight, BadgeCheck, Network
} from 'lucide-react';
import {
  MARQUEE_ROW_1,
  MARQUEE_ROW_2,
  PLATFORM_FEATURES,
  WORKFLOW_STEPS,
  CASE_STUDIES,
  SMART_CONTRACT_FEATURES,
  TECH_STACK,
  FUTURE_VISION
} from '../data/homePageData';
import './Home.css';

const NAV_LINKS = [
  { label: 'Verify', path: '/verify' },
  { label: 'Track', path: '/track' },
  { label: 'Transparency', path: '/transparency' },
  { label: 'How It Works', path: '/how-it-works' }
];

function Home() {
  const [activeWorkflow, setActiveWorkflow] = useState(0);
  const heroRef = useRef(null);
  const workflowRef = useRef(null);

  return (
    <div className="home-container">
      {/* 1. HERO SECTION */}
      <section ref={heroRef} className="hero-section flex-center">
        <div className="hero-backdrop-glow"></div>
        <div className="grid-overlay"></div>
        
        <div className="hero-content-wrapper">
          <div className="hero-meta animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <span className="pill-badge"><Network size={14} /> Decentralized Supply Ledger v1.0</span>
          </div>
          
          <h1 className="hero-main-title animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Luxury Authentication <br />
            <span className="text-gradient">Reimagined.</span>
          </h1>
          
          <p className="hero-subtitle animate-slide-up" style={{ animationDelay: '0.3s' }}>
            Eradicating luxury counterfeit markets by binding physical high-end handbags to immutably secured digital twins on the Ethereum blockchain.
          </p>
          
          <div className="hero-actions-container animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Link to="/verify" className="btn-cinematic">
              <span>Launch Verification Portal</span>
              <ChevronRight size={18} className="arrow-icon" />
            </Link>
            <Link to="/track" className="btn-cinematic-secondary">
              <span>Track Bag History</span>
            </Link>
          </div>
        </div>

        {/* Center Immersive Visual */}
        <div className="hero-visual-wrapper animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="luxury-radar-box">
            <div className="radar-circle circle-1"></div>
            <div className="radar-circle circle-2"></div>
            <div className="radar-circle circle-3"></div>
            <div className="radar-glow"></div>
            <div className="radar-handbag-silhouette">
              <Smartphone size={72} className="gold-icon pulse-animation" />
              <div className="hologram-grid-overlay"></div>
            </div>
            <span className="holographic-data-tag">NFC_STATE: SECURE</span>
            <span className="holographic-data-tag-right">BLOCK_LEDGER: SYNCED</span>
          </div>
        </div>
      </section>

      {/* 2. MARQUEE SHOWCASE SECTION */}
      <section className="marquee-showcase-section">
        <div className="section-meta-label">Decentralized Asset Showcase</div>
        
        <div className="marquee-wrapper">
          {/* Row 1: Left to Right */}
          <div className="marquee-track row-left">
            {/* Double array to achieve infinite loop effect */}
            {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, idx) => (
              <div key={`m1-${idx}`} className="marquee-card glass-panel">
                <div className="marquee-image-container">
                  <img src={item.image} alt={item.name} />
                  <div className="image-blur-shadow"></div>
                </div>
                <div className="marquee-card-content">
                  <h4>{item.name}</h4>
                  <span className="font-mono">{item.id}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: Right to Left */}
          <div className="marquee-track row-right">
            {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, idx) => (
              <div key={`m2-${idx}`} className="marquee-card glass-panel gold-border-card">
                <div className="marquee-image-container">
                  <img src={item.image} alt={item.name} />
                  <div className="image-blur-shadow"></div>
                </div>
                <div className="marquee-card-content">
                  <h4>{item.name}</h4>
                  <span className="font-mono" style={{ color: 'var(--gold-light)' }}>{item.id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT SECTION */}
      <section className="about-section glass-panel">
        <div className="about-glow"></div>
        <div className="about-content">
          <span className="section-index-pill">01 / CONCEPT</span>
          <h2 className="about-title">Why Cryptographic Trust Matters</h2>
          <p className="about-desc">
            Traditional luxury supply chains struggle under centralized databases that remain highly vulnerable to <strong>information silos, single-point manipulation, and retail cloning</strong>. When a physical bag lacks an unbreakable link to its digital certificate, duplicate counterfeits slip into secondary marketplaces undetected.
          </p>
          <p className="about-desc-secondary">
            PureMark rewrites this model. By generating an immutable record at manufacturing assembly, securing metadata on the InterPlanetary File System (IPFS), and executing transfer agreements directly on-chain, we render counterfeit operations completely obsolete. Trust is no longer blind—it is mathematically verified.
          </p>
        </div>
        <div className="about-visual">
          <div className="about-blockchain-cube">
            <div className="cube-face face-front"><Lock size={40} className="gold-icon" /></div>
            <div className="cube-face face-back"><FileCheck size={40} className="gold-icon" /></div>
            <div className="cube-face face-left"><Network size={40} className="gold-icon" /></div>
            <div className="cube-face face-right"><Layers size={40} className="gold-icon" /></div>
            <div className="cube-face face-top"><CheckCircle size={40} className="gold-icon" /></div>
            <div className="cube-face face-bottom"><ShieldCheck size={40} className="gold-icon" /></div>
          </div>
        </div>
      </section>

      {/* 4. FEATURES / SERVICES SECTION */}
      <section className="features-services-section">
        <div className="features-header">
          <span className="section-index-pill bg-dark">02 / FEATURES</span>
          <h2 className="features-headline">The Core Architecture of Luxury Protection</h2>
          <p className="features-subheadline">Every tool needed to lock authenticity and trace provenance seamlessly.</p>
        </div>

        <div className="features-editorial-grid">
          {PLATFORM_FEATURES.map((feature, idx) => (
            <div key={`feat-${idx}`} className="feature-editorial-item">
              <div className="feature-item-num">{feature.index}</div>
              <div className="feature-item-body">
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. TRACEABILITY WORKFLOW SECTION */}
      <section ref={workflowRef} className="workflow-traceability-section glass-panel">
        <div className="workflow-glow-overlay"></div>
        <div className="workflow-content">
          <span className="section-index-pill">03 / TRACEABILITY</span>
          <h2 className="workflow-title">The Immutable Lifetime Journey</h2>
          <p className="workflow-subtitle">How a high-end handbag proceeds from the craftsman's hands to the buyer's digital vault.</p>

          <div className="workflow-timeline-wrapper">
            {/* Progress line */}
            <div className="timeline-progress-bar">
              <div 
                className="timeline-progress-fill" 
                style={{ width: `${(activeWorkflow / (WORKFLOW_STEPS.length - 1)) * 100}%` }}
              ></div>
            </div>

            <div className="timeline-steps-nodes">
              {WORKFLOW_STEPS.map((step, idx) => {
                const IconComponent = step.icon;
                return (
                  <button 
                    key={`step-${idx}`} 
                    className={`timeline-node-btn ${idx <= activeWorkflow ? 'active' : ''} ${idx === activeWorkflow ? 'selected' : ''}`}
                    onClick={() => setActiveWorkflow(idx)}
                  >
                    <div className="node-ring"></div>
                    <div className="node-icon-holder">
                      <IconComponent size={20} />
                    </div>
                    <span className="node-step-label">{step.role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Staggered text card describing selected step */}
          <div className="workflow-step-detail-card glass-panel">
            <div className="step-detail-header">
              <span className="step-badge">Phase {WORKFLOW_STEPS[activeWorkflow].step}</span>
              <h3>{WORKFLOW_STEPS[activeWorkflow].title}</h3>
            </div>
            <p className="step-detail-desc">{WORKFLOW_STEPS[activeWorkflow].desc}</p>
          </div>
        </div>
      </section>

      {/* 6. SHOWCASE / CASE STUDY SECTION */}
      <section className="showcase-case-study-section">
        <div className="showcase-header">
          <span className="section-index-pill bg-dark">04 / INTEGRATIONS</span>
          <h2 className="showcase-title">Active Platform Verification Trials</h2>
          <p className="showcase-subtitle">Live case studies of luxury brands utilizing the PureMark protocol to establish secure asset registries.</p>
        </div>

        {/* Sticky Stacking Project Cards */}
        <div className="case-studies-stack-container">
          {CASE_STUDIES.map((study, idx) => (
            <div 
              key={study.id} 
              className="case-study-card glass-panel"
              style={{
                top: `calc(100px + ${idx * 40}px)`,
                transform: `scale(${1 - (CASE_STUDIES.length - 1 - idx) * 0.03})`
              }}
            >
              <div className="case-study-info">
                <span className="case-category">{study.category}</span>
                <h3>{study.title}</h3>
                <p className="case-desc">{study.desc}</p>
                <div className="case-stat-badge">
                  <BadgeCheck size={18} className="gold-icon" />
                  <span>{study.stat}</span>
                </div>
              </div>
              <div className="case-study-visual">
                <img src={study.image} alt={study.title} className="case-img" />
                <div className="case-visual-overlay"></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. SECURITY / SMART CONTRACT SECTION */}
      <section className="security-contract-section glass-panel">
        <div className="security-grid-glow"></div>
        <div className="security-content">
          <span className="section-index-pill">05 / SECURITY</span>
          <h2 className="security-title">Cryptographic Solidity Verification</h2>
          <p className="security-desc">
            All system logic operates under fully audited, decentralized Solidity smart contracts. Once a digital twin is minted and bound, its core cryptographic parameters—such as brand origin, generation timestamps, and product hash CID—remain permanently set.
          </p>
          
          <div className="security-cards-grid">
            {SMART_CONTRACT_FEATURES.map((item, idx) => (
              <div key={`sec-${idx}`} className="security-card">
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="security-visual">
          <div className="crypto-terminal glass-panel">
            <div className="terminal-header">
              <div className="terminal-dot red"></div>
              <div className="terminal-dot yellow"></div>
              <div className="terminal-dot green"></div>
              <span className="terminal-title">PureMarkRegistry.sol</span>
            </div>
            <div className="terminal-body font-mono">
              <p className="text-muted">// SPDX-License-Identifier: MIT</p>
              <p><span className="text-gold">pragma solidity</span> ^0.8.20;</p>
              <br />
              <p><span className="text-gold">contract</span> PureMarkRegistry &#123;</p>
              <p className="indent"><span className="text-blue">struct</span> Handbag &#123;</p>
              <p className="indent-2">string productId;</p>
              <p className="indent-2">string productHash; <span className="text-muted">// IPFS CID</span></p>
              <p className="indent-2">address currentOwner;</p>
              <p className="indent-2">uint256 createdAt;</p>
              <p className="indent">&#125;</p>
              <br />
              <p className="indent"><span className="text-blue">mapping</span>(string =&gt; Handbag) <span className="text-gold">private</span> _bags;</p>
              <p>&#125;</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. TECHNOLOGY STACK SECTION */}
      <section className="tech-stack-section">
        <div className="tech-header">
          <span className="section-index-pill bg-dark">06 / ARCHITECTURE</span>
          <h2 className="tech-title">Optimized Multi-Layer Stack</h2>
          <p className="tech-subtitle">Built with industry-standard frameworks and high-performance Web3 solutions.</p>
        </div>

        <div className="tech-cards-grid">
          {TECH_STACK.map((tech, idx) => (
            <div key={`tech-${idx}`} className="tech-card glass-panel">
              <span className="tech-category">{tech.category}</span>
              <h3>{tech.name}</h3>
              <p>{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. VISION / FUTURE SECTION */}
      <section className="vision-future-section glass-panel">
        <div className="vision-glow"></div>
        <div className="vision-content">
          <span className="section-index-pill">07 / FUTURE</span>
          <h2 className="vision-title">The Next Era of Luxury Preservation</h2>
          <p className="vision-desc">
            As Web3 and augmented reality evolve, our protocol expands to support advanced authentication patterns that ensure permanent brand authenticity across both physical collections and immersive digital spaces.
          </p>

          <div className="vision-list-container">
            {FUTURE_VISION.map((vision, idx) => (
              <div key={`vis-${idx}`} className="vision-list-item">
                <div className="vision-marker">
                  <ArrowRight size={18} className="gold-icon" />
                </div>
                <div className="vision-body">
                  <h4>{vision.title}</h4>
                  <p>{vision.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CONTACT / FOOTER SECTION */}
      <section className="contact-footer-section">
        <div className="contact-glow-overlay"></div>
        <div className="contact-content">
          <h2 className="contact-title">Secure Every Luxury Handbag.</h2>
          <p className="contact-desc">
            Join the new standard of transparency and trust. Interact with the live on-chain registry or verify your physical item instantly.
          </p>

          <div className="contact-actions">
            <Link to="/verify" className="btn-cinematic">
              <span>Launch Verification Portal</span>
              <ChevronRight size={18} />
            </Link>
            <Link to="/how-it-works" className="btn-cinematic-secondary">
              <span>How It Works</span>
            </Link>
          </div>

          <div className="footer-meta-grid">
            <div className="footer-brand-info">
              <div className="footer-brand-title">PUREMARK</div>
              <p>Cryptographic luxury handbag certification. Built on EVM smart contracts, Supabase, and IPFS.</p>
            </div>
            
            <div className="footer-links-group">
              <h4>Navigation</h4>
              <ul>
                {NAV_LINKS.map((link, idx) => (
                  <li key={`nav-${idx}`}><Link to={link.path}>{link.label}</Link></li>
                ))}
              </ul>
            </div>
            
            <div className="footer-links-group">
              <h4>Active Status</h4>
              <div className="status-indicator">
                <div className="status-dot-active animate-pulse-glow"></div>
                <span>EVM Smart Contract Online</span>
              </div>
              <div className="status-indicator mt-2">
                <div className="status-dot-active animate-pulse-glow"></div>
                <span>IPFS Gateway Connected</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} PureMark Inc. All rights reserved. Under MIT License.</p>
            <p className="font-mono text-muted" style={{ fontSize: '0.75rem' }}>BUILD_HASH: 0x8a92f02271a3c58b4da918</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
