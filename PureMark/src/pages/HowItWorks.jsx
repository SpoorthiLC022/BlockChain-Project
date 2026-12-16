import React from 'react';
import { Factory, Database, Truck, Smartphone, ArrowRight } from 'lucide-react';
import './HowItWorks.css';

function HowItWorks() {
  const steps = [
    {
      id: 1,
      title: 'Manufacturing',
      icon: <Factory size={40} className="step-icon" />,
      description: 'Luxury brands embed a secure, tamper-proof NFC chip into the physical product during the artisanal creation process.'
    },
    {
      id: 2,
      title: 'Blockchain Registration',
      icon: <Database size={40} className="step-icon" />,
      description: 'A digital twin of the product is minted on the blockchain, generating an immutable cryptographic signature tied to the NFC chip.'
    },
    {
      id: 3,
      title: 'Supply Chain Tracking',
      icon: <Truck size={40} className="step-icon" />,
      description: 'As the product moves globally from distributors to retail boutiques, every scan updates its verifiable location history on the decentralized ledger.'
    },
    {
      id: 4,
      title: 'Customer Verification',
      icon: <Smartphone size={40} className="step-icon" />,
      description: 'Upon purchase, the consumer simply taps the product with their smartphone to instantly verify authenticity and claim digital ownership.'
    }
  ];

  return (
    <div className="how-wrapper animate-fade-in">
      <div className="how-header">
        <h1>How PureMark Works</h1>
        <p>Bridging the gap between physical artisanship and digital provenance in four seamless steps.</p>
      </div>

      <div className="steps-container">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div 
              className="step-card glass-panel animate-slide-up" 
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="step-number">{step.id}</div>
              <div className="step-icon-wrapper">
                {step.icon}
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
            
            {/* Arrow connecting steps (hidden on mobile, visible on desktop) */}
            {index < steps.length - 1 && (
              <div className="step-arrow animate-fade-in" style={{ animationDelay: `${(index * 0.2) + 0.1}s` }}>
                <ArrowRight size={32} color="var(--gold-primary)" opacity={0.5} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="ecosystem-note glass-panel animate-slide-up" style={{ animationDelay: '0.8s' }}>
        <h3>A Trustless Ecosystem</h3>
        <p>
          By removing the need for a centralized authority, PureMark mathematically eliminates counterfeiting. 
          The blockchain guarantees that once a record is created, it can never be altered, forged, or destroyed.
        </p>
      </div>
    </div>
  );
}

export default HowItWorks;
