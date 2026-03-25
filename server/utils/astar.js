/**
 * A* based journey planning with mode-weighted edge costs
 * Simplified for charging-stop selection from a list of candidate stations
 */

const BATTERY_MIN = 0.20; // 20% reserve
const BATTERY_MAX = 0.85; // 85% max charge

/**
 * Haversine distance between two lat/lng points in km
 */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Calculate edge cost between two nodes based on mode
 * @param {'cheap'|'fast'|'balanced'} mode
 * @param {Object} station
 */
function edgeCost(mode, station) {
  const power = station.power || 7.2; // kW
  const price = station.pricePerKwh || 12; // INR/kWh

  if (mode === 'cheap') return price;        // minimize price
  if (mode === 'fast') return 200 / power;   // minimize charge time (higher power = less cost)
  return (price + 200 / power) / 2;          // balanced
}

/**
 * Plan stops using greedy-A* selection along the route
 * @param {Object} params
 * @returns {Array} ordered charging stops
 */
function planStops({ sourceLat, sourceLng, destLat, destLng, stations, batteryPercent, vehicleRange, mode }) {
  const effectiveRange = vehicleRange * (batteryPercent / 100) * 0.85; // usable range
  const totalDist = haversine(sourceLat, sourceLng, destLat, destLng);

  if (effectiveRange >= totalDist * 1.1) {
    // Can make it without charging
    return [];
  }

  const stops = [];
  let currentLat = sourceLat;
  let currentLng = sourceLng;
  let currentBattery = batteryPercent / 100;

  let iterations = 0;
  while (haversine(currentLat, currentLng, destLat, destLng) > vehicleRange * BATTERY_MIN && iterations < 20) {
    iterations++;
    const reachableDist = vehicleRange * (currentBattery - BATTERY_MIN);

    // Filter stations reachable from current position
    const candidates = stations.filter((s) => {
      const d = haversine(currentLat, currentLng, s.lat, s.lng);
      return d <= reachableDist && d > 5; // at least 5km away
    });

    if (candidates.length === 0) break;

    // Score each candidate: prefer ones closer to destination
    const distToDest = haversine(currentLat, currentLng, destLat, destLng);
    const scored = candidates.map((s) => ({
      ...s,
      score:
        edgeCost(mode, s) +
        0.5 * haversine(s.lat, s.lng, destLat, destLng) / distToDest,
    }));

    scored.sort((a, b) => a.score - b.score);
    const best = scored[0];

    const distToStop = haversine(currentLat, currentLng, best.lat, best.lng);
    const arrivalBattery = Math.max(
      BATTERY_MIN,
      currentBattery - distToStop / vehicleRange
    );
    const suggestedCharge = Math.round(BATTERY_MAX * 100);
    const energyNeeded = (BATTERY_MAX - arrivalBattery) * (vehicleRange / 5); // rough kWh (range/5 as capacity proxy)
    const chargingTime = Math.round((energyNeeded / best.power) * 60);
    const cost = Math.round(energyNeeded * (best.pricePerKwh || 12));

    stops.push({
      ...best,
      arrivalBattery: Math.round(arrivalBattery * 100),
      suggestedCharge,
      chargingTime,
      cost,
    });

    currentLat = best.lat;
    currentLng = best.lng;
    currentBattery = BATTERY_MAX;
  }

  return stops;
}

module.exports = { planStops, haversine };
