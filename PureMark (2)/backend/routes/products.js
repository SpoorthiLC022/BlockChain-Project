const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

// Verify Product
router.post('/verify', async (req, res) => {
  try {
    const { productId, method } = req.body;
    const product = await Product.findOne({ productId });

    if (product && product.isAuthentic) {
      return res.status(200).json({ 
        result: 'Authentic', 
        message: 'Product verified successfully',
        product 
      });
    } else {
      return res.status(200).json({ 
        result: 'Fake', 
        message: 'Product not found or marked as counterfeit' 
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Product Details
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track Product (Timeline Simulation)
router.get('/track/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Mock timeline for tracking
    const timeline = [
      { status: 'Manufactured', location: 'Paris Facility', date: product.createdAt },
      { status: 'Registered on Blockchain', hash: product.blockchainHash, date: new Date(product.createdAt.getTime() + 86400000) },
      { status: 'Shipped to Retail', location: 'New York Boutique', date: new Date(product.createdAt.getTime() + 86400000 * 3) }
    ];

    res.status(200).json({ product, timeline });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create Product (Internal/Admin)
router.post('/', async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
