const express = require('express');
const router = express.Router();
const axios = require('axios');

const MOCK_STATIONS = [
  { id: '1', name: 'Tata Power - Khopoli', lat: 18.787, lng: 73.345, power: 50, connectorType: 'CCS2', pricePerKwh: 9, brand: 'Tata Power' },
  { id: '2', name: 'Ather Grid - Lonavala', lat: 18.748, lng: 73.406, power: 7.2, connectorType: 'Type2', pricePerKwh: 8, brand: 'Ather' },
  { id: '3', name: 'ChargeZone - Pune Highway', lat: 18.628, lng: 73.678, power: 60, connectorType: 'CCS2', pricePerKwh: 11, brand: 'ChargeZone' },
  { id: '4', name: 'BPCL EV Hub - Wakad', lat: 18.598, lng: 73.761, power: 25, connectorType: 'CCS2', pricePerKwh: 10, brand: 'BPCL' },
  { id: '5', name: 'Zeon Charging - Khandala', lat: 18.762, lng: 73.387, power: 120, connectorType: 'CCS2', pricePerKwh: 15, brand: 'Zeon' },
  { id: '6', name: 'Magenta ChargeGrid - Navi Mumbai', lat: 19.033, lng: 73.019, power: 22, connectorType: 'Type2', pricePerKwh: 9, brand: 'Magenta' },
  { id: '7', name: 'Fortum - Thane', lat: 19.218, lng: 72.978, power: 50, connectorType: 'CCS2', pricePerKwh: 12, brand: 'Fortum' },
  { id: '8', name: 'Delta Electronics - Vashi', lat: 19.075, lng: 73.000, power: 7.2, connectorType: 'Type2', pricePerKwh: 8, brand: 'Delta' },
];

// GET /api/stations?lat=&lng=&radius=&connector=
router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius = 50, connector } = req.query;
    const key = process.env.OPENCHARGEMAP_KEY;

    if (!key || key === 'YOUR_OPENCHARGEMAP_KEY_HERE') {
      // Return mock data filtered by connector
      const filtered = MOCK_STATIONS.filter(
        (s) => !connector || s.connectorType === connector || connector === 'Any'
      );
      return res.json({ success: true, mock: true, stations: filtered });
    }

    const url = `https://api.openchargemap.io/v3/poi/?output=json&compact=true&verbose=false&latitude=${lat}&longitude=${lng}&distance=${radius}&distanceunit=KM&key=${key}`;
    const { data } = await axios.get(url);

    const stations = data.map((s) => ({
      id: s.ID,
      name: s.AddressInfo?.Title || 'Unknown Station',
      lat: s.AddressInfo?.Latitude,
      lng: s.AddressInfo?.Longitude,
      power: s.Connections?.[0]?.PowerKW || 7.2,
      connectorType: s.Connections?.[0]?.ConnectionType?.Title || 'Type2',
      pricePerKwh: 12, // OpenChargeMap doesn't always have pricing
      brand: s.OperatorInfo?.Title || 'Unknown',
    }));

    res.json({ success: true, stations });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
