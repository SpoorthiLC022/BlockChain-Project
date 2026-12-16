import React, { useState } from 'react';
import { QrCode, Plus, Download, Hash } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

function GenerateQR() {
  const { user } = useAuth();
  const [productDetails, setProductDetails] = useState({
    model: '',
    brand: 'Aura Paris', // Default mock brand
    batch: ''
  });
  const [generatedQR, setGeneratedQR] = useState(null);

  // Role-based access check
  if (!user || (user.role !== 'Manufacturer' && user.role !== 'Admin')) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!productDetails.model || !productDetails.batch) return;
    
    // Simulate generation of a unique ID and QR
    const randomHex = Math.floor(Math.random()*16777215).toString(16);
    setGeneratedQR(`PRD-${randomHex.toUpperCase()}-${new Date().getFullYear()}`);
  };

  return (
    <div className="page-container animate-fade-in" style={{ padding: '2rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Generate QR Codes</h1>
        <p>Mint new product digital twins and generate NFC/QR links.</p>
      </div>

      <div className="glass-panel" style={{ padding: '3rem' }}>
        <form onSubmit={handleGenerate}>
          <div className="form-group">
            <label className="form-label">Brand</label>
            <input type="text" className="form-input" value={productDetails.brand} readOnly />
          </div>
          <div className="form-group">
            <label className="form-label">Product Model</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Classic Noir Flap" 
              value={productDetails.model}
              onChange={(e) => setProductDetails({...productDetails, model: e.target.value})}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Batch / Production Run</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. BATCH-04-2024" 
              value={productDetails.batch}
              onChange={(e) => setProductDetails({...productDetails, batch: e.target.value})}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 mt-4" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> Generate Digital Twin
          </button>
        </form>

        {generatedQR && (
          <div className="generated-result animate-slide-up" style={{ marginTop: '3rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2rem' }}>
            <h3 style={{ color: 'var(--gold-primary)', marginBottom: '1rem' }}>Successfully Minted!</h3>
            <div style={{ background: '#fff', padding: '1.5rem', display: 'inline-block', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <QrCode size={150} color="#000" />
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Product ID: </span>
              <span style={{ fontFamily: 'monospace', color: 'var(--text-main)', fontSize: '1.2rem', marginLeft: '0.5rem' }}>{generatedQR}</span>
            </div>
            <button className="btn btn-outline mt-4" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Download size={16} /> Download QR Assets
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default GenerateQR;
