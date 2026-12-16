const express = require('express');
const History = require('../models/History');
const router = express.Router();

// Add History Record
router.post('/add', async (req, res) => {
  try {
    const { userId, productId, method, result } = req.body;
    const historyRecord = new History({ userId, productId, method, result });
    const saved = await historyRecord.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get User History
router.get('/user/:userId', async (req, res) => {
  try {
    // If we have a generic "All" history view for the demo we can just fetch all,
    // but here we filter by userId if provided. 
    // For testing without auth middleware attached yet, we can handle undefined userId.
    const query = req.params.userId !== 'all' ? { userId: req.params.userId } : {};
    const history = await History.find(query).sort({ timestamp: -1 });
    res.status(200).json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
