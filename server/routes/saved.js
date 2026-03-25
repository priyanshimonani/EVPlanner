const express = require('express');
const router = express.Router();
const Journey = require('../models/Journey');

// GET /api/saved
router.get('/', async (req, res) => {
  try {
    const journeys = await Journey.find({ isSaved: true }).sort({ createdAt: -1 });
    res.json({ success: true, journeys });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/saved
router.post('/', async (req, res) => {
  try {
    const journey = await Journey.findByIdAndUpdate(
      req.body.journeyId,
      { isSaved: true },
      { new: true }
    );
    if (!journey) return res.status(404).json({ success: false, error: 'Journey not found' });
    res.json({ success: true, journey });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/saved/:id
router.delete('/:id', async (req, res) => {
  try {
    await Journey.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Journey deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
