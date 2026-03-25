const express = require('express');
const router = express.Router();
const { calculateBatteryHealth } = require('../utils/batteryCalc');

// POST /api/battery/health
router.post('/health', (req, res) => {
  try {
    const { age = 0, cycles = 0, habits = 'mixed', dailyUsage = 50 } = req.body;
    const result = calculateBatteryHealth({ age, cycles, habits, dailyUsage });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
