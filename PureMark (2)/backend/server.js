const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const historyRoutes = require('./routes/history');
const userRoutes = require('./routes/users');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/users', userRoutes);

const { MongoMemoryServer } = require('mongodb-memory-server');

// Database Connection
async function startServer() {
  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri);
    console.log('Connected to In-Memory MongoDB');
    
    // Seed some mock products for testing
    await seedDatabase();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

startServer();

async function seedDatabase() {
  const Product = require('./models/Product');
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.create([
      { productId: 'PRD-8X9B-2023', name: 'Classic Noir Flap', brand: 'Aura Paris', isAuthentic: true, blockchainHash: '0xabc123...' },
      { productId: 'AUTH123', name: 'Vintage Tote', brand: 'Heritage', isAuthentic: true, blockchainHash: '0xdef456...' }
    ]);
    console.log('Database seeded with mock products');
  }
}


