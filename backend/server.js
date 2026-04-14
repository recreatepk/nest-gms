require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const morgan   = require('morgan');
const path     = require('path');
const connectDB = require('./config/database');

const app = express();

/* ── Connect Database ── */
connectDB();

/* ── Middleware ── */
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : '*',
  methods: ['GET','POST','PUT','PATCH','DELETE'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

/* ── Serve Frontend ── */
app.use(express.static(path.join(__dirname, '../frontend')));

/* ── API Routes ── */
app.use('/api', require('./routes/index'));

/* ── Health Check ── */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🏨 Nest GMS API is running',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

/* ── Catch-all: serve frontend ── */
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

/* ── Global Error Handler ── */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🏨 Nest Guest House GMS`);
  console.log(`📍 House B-144, Block 5, Gulshan-e-Iqbal, Karachi`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🌿 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
