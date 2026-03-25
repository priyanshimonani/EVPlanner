/**
 * Battery Health Calculator
 * Calculates State of Health (SOH) based on usage patterns
 */

/**
 * @param {Object} params
 * @param {number} params.age        - Battery age in years
 * @param {number} params.cycles     - Total charge cycles
 * @param {string} params.habits     - 'fast' | 'slow' | 'mixed'
 * @param {number} params.dailyUsage - Avg daily usage in km
 * @returns {{ health: number, usableCapacity: number, classification: string, rangeImpact: number }}
 */
function calculateBatteryHealth({ age = 0, cycles = 0, habits = 'mixed', dailyUsage = 50 }) {
  let health = 100;

  // Age penalty: ~2% per year (linear degradation model)
  health -= age * 2;

  // Cycle penalty: ~0.01% per cycle
  health -= cycles * 0.01;

  // Charging habit penalty
  if (habits === 'fast') health -= 8;
  else if (habits === 'mixed') health -= 3;
  // slow: no penalty

  // Daily usage penalty (depth of discharge simulation)
  if (dailyUsage > 150) health -= 6;
  else if (dailyUsage > 100) health -= 3;
  else if (dailyUsage > 60) health -= 1;

  // Clamp between 40 and 100
  health = Math.max(40, Math.min(100, Math.round(health)));

  // Usable capacity: 25% – 85% of remaining health
  const usableCapacity = Math.round(health * 0.6); // 60% of health = usable range

  // Classification
  let classification;
  if (health >= 85) classification = 'Excellent';
  else if (health >= 70) classification = 'Good';
  else if (health >= 55) classification = 'Moderate';
  else classification = 'Poor';

  // Range impact percentage loss
  const rangeImpact = Math.round(100 - health);

  return { health, usableCapacity, classification, rangeImpact };
}

module.exports = { calculateBatteryHealth };
