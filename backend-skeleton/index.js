/**
 * Grosirin E-Commerce - Main Server Entry Point
 * Aplikasi E-commerce untuk warung kecil (grosiran)
 * Sertifikasi LSP Junior Web Developer - BNSP
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const { sequelize } = require('./models');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/uploads', express.static('uploads'));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Import Routes
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reportRoutes = require('./routes/reportRoutes');
const regionRoutes = require('./routes/regionRoutes');
const chatRoutes = require('./routes/chatRoutes');

// Register API Routes
app.use('/api', userRoutes);
app.use('/api', categoryRoutes);
app.use('/api', productRoutes);
app.use('/api', orderRoutes);
app.use('/api', reportRoutes);
app.use('/api', regionRoutes);
app.use('/api', chatRoutes);

// Root API check
app.get('/api', (req, res) => res.json({
  success: true,
  message: 'Grosirin API - E-Commerce Grosir untuk Warung',
  version: '1.0.0'
}));

// Serve frontend for all other routes (SPA)
app.get('{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Global Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

sequelize.sync().then(() => {
  console.log('✅ Database terhubung & tersinkronisasi');
  app.listen(PORT, () => {
    console.log(`🚀 Grosirin Server berjalan di http://localhost:${PORT}`);
    console.log(`📦 API tersedia di http://localhost:${PORT}/api`);
  });
}).catch((error) => {
  console.error('❌ Database connection error:', error);
});