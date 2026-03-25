const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/journey', require('./routes/journey'));
app.use('/api/stations', require('./routes/stations'));
app.use('/api/battery', require('./routes/battery'));
app.use('/api/saved', require('./routes/saved'));
app.use('/api/vehicles', require('./routes/vehicles'));

// Health check
app.get('/', (req, res) => res.json({ message: 'EV Planner API running 🚗⚡' }));

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ev_planner';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    // Start server anyway so frontend still works with mock data
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT} (no DB)`));
  });
