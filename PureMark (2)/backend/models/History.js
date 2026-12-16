const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productId: { type: String, required: true },
  method: { type: String, enum: ['QR Scan', 'Manual Entry'], required: true },
  result: { type: String, enum: ['Authentic', 'Fake'], required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('History', HistorySchema);
