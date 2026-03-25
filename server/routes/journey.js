const express = require('express');
const router = express.Router();
const axios = require('axios');
const { planStops, haversine } = require('../utils/astar');
const Journey = require('../models/Journey');

// Mock Indian charging stations for demo (when API key is placeholder)
const MOCK_STATIONS = [
  { _id: '1', name: 'Tata Power - Khopoli', lat: 18.787, lng: 73.345, power: 50, connectorType: 'CCS2', pricePerKwh: 9 },
  { _id: '2', name: 'Ather Grid - Lonavala', lat: 18.748, lng: 73.406, power: 7.2, connectorType: 'Type2', pricePerKwh: 8 },
  { _id: '3', name: 'ChargeZone - Pune Highway', lat: 18.628, lng: 73.678, power: 60, connectorType: 'CCS2', pricePerKwh: 11 },
  { _id: '4', name: 'BPCL EV Hub - Wakad', lat: 18.598, lng: 73.761, power: 25, connectorType: 'CCS2', pricePerKwh: 10 },
  { _id: '5', name: 'Zeon Charging - Khandala', lat: 18.762, lng: 73.387, power: 120, connectorType: 'CCS2', pricePerKwh: 15 },
];

// POST /api/journey/plan
router.post('/plan', async (req, res) => {
  try {
    const {
      source, destination, batteryPercent = 80, vehicleRange = 300,
      connectorType = 'CCS2', mode = 'balanced', sourceLat, sourceLng, destLat, destLng,
    } = req.body;

    // Use provided coords or mock Indian locations
    const sLat = sourceLat || 19.0760;
    const sLng = sourceLng || 72.8777;
    const dLat = destLat || 18.5204;
    const dLng = destLng || 73.8567;

    // Get charging stations (mock or real)
    let stations = MOCK_STATIONS.filter(
      (s) => !connectorType || s.connectorType === connectorType || connectorType === 'Any'
    );

    // Plan stops using A* greedy algorithm
    const stops = planStops({ sourceLat: sLat, sourceLng: sLng, destLat: dLat, destLng: dLng, stations, batteryPercent, vehicleRange, mode });
    const totalDist = Math.round(haversine(sLat, sLng, dLat, dLng));
    const totalCost = stops.reduce((sum, s) => sum + (s.cost || 0), 0);
    const etaMinutes = Math.round(totalDist / 70 * 60) + stops.reduce((sum, s) => sum + (s.chargingTime || 0), 0);
    const etaHrs = Math.floor(etaMinutes / 60);
    const etaMins = etaMinutes % 60;

    const journeyData = {
      source, destination, sourceLat: sLat, sourceLng: sLng, destLat: dLat, destLng: dLng,
      mode, batteryPercent, vehicleRange, totalDistance: totalDist,
      eta: `${etaHrs}h ${etaMins}m`, totalCost, stops,
    };

    // Try to save to DB (graceful fail if no DB)
    try {
      const journey = await Journey.create(journeyData);
      return res.json({ success: true, journey });
    } catch (dbErr) {
      return res.json({ success: true, journey: { ...journeyData, _id: Date.now().toString() } });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/journey/recalculate
router.post('/recalculate', async (req, res) => {
  try {
    const { currentLat, currentLng, destLat, destLng, batteryPercent, vehicleRange, connectorType, mode } = req.body;

    const stations = MOCK_STATIONS.filter(
      (s) => !connectorType || s.connectorType === connectorType || connectorType === 'Any'
    );

    const stops = planStops({ sourceLat: currentLat, sourceLng: currentLng, destLat, destLng, stations, batteryPercent, vehicleRange, mode: mode || 'balanced' });
    const totalDist = Math.round(haversine(currentLat, currentLng, destLat, destLng));
    const totalCost = stops.reduce((sum, s) => sum + (s.cost || 0), 0);

    res.json({ success: true, stops, totalDistance: totalDist, totalCost });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/journey/get-route (Mapbox proxy)
router.post('/get-route', async (req, res) => {
  try {
    const { coordinates } = req.body; // [[lng,lat], [lng,lat], ...]
    const token = process.env.MAPBOX_TOKEN;

    if (!token || token === 'YOUR_MAPBOX_TOKEN_HERE') {
      // Return mock polyline
      return res.json({ success: true, mock: true, distance: 150000, duration: 7200, polyline: null });
    }

    const coordStr = coordinates.map((c) => c.join(',')).join(';');
    const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordStr}?geometries=geojson&access_token=${token}`;
    const { data } = await axios.get(url);
    const route = data.routes[0];
    res.json({ success: true, distance: route.distance, duration: route.duration, geometry: route.geometry });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
