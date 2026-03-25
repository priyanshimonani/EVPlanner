import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { calcBatteryHealth } from '../api';
import './BatteryHealth.css';

export default function BatteryHealth() {
  const [params, setParams] = useState({
    age: 2,
    cycles: 300,
    dailyUsage: 50,
  });
  const [habits, setHabits] = useState('balanced');
  const [healthScore, setHealthScore] = useState(100);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHealth = async () => {
      setLoading(true);
      try {
        const { data } = await calcBatteryHealth({ ...params, habits });
        setHealthScore(data.currentHealthPercent);
      } catch {
        // Fallback local calculation if API fails
        let penalty = (params.age * 2) + ((params.cycles / 500) * 2) + ((params.dailyUsage / 100) * 1);
        if (habits === 'fast') penalty *= 1.5;
        if (habits === 'gentle') penalty *= 0.7;
        setHealthScore(Math.max(10, Math.round(100 - penalty)));
      }
      setLoading(false);
    };
    
    // Debounce recalculation slightly
    const timer = setTimeout(fetchHealth, 300);
    return () => clearTimeout(timer);
  }, [params, habits]);

  const handleChange = (e) => {
    setParams(prev => ({ ...prev, [e.target.name]: Number(e.target.value) }));
  };

  return (
    <div className="page">
      <div className="container" style={{ paddingBottom: 60 }}>
        <div className="battery-header">
          <div>
            <h2 className="serif">Battery Health</h2>
            <p className="text-muted" style={{ marginTop: 8 }}>Real-time State of Health (SOH) Estimation</p>
          </div>
        </div>

        <div className="battery-layout">
          {/* Left: Huge typography result */}
          <motion.div 
            className="battery-result-panel glass-surface"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="result-label text-muted">Estimated Health</div>
            <div className={`massive-score ${loading ? 'loading-score' : ''}`}>
              {healthScore}<span className="percent-sign">%</span>
            </div>
            
            <div className="health-classification">
              {healthScore >= 90 ? (
                <span className="pill pill-orange">Optimal Condition</span>
              ) : healthScore >= 80 ? (
                <span className="pill pill-dark">Normal Degradation</span>
              ) : healthScore >= 70 ? (
                <span className="pill pill-dark" style={{ color: '#FFB800' }}>Moderate Wear</span>
              ) : (
                <span className="pill pill-dark" style={{ color: '#FF4444' }}>Degraded / Replace</span>
              )}
            </div>
          </motion.div>

          {/* Right: Sliders */}
          <motion.div 
            className="battery-controls-panel glass"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="control-group">
              <div className="control-header">
                <span className="control-label">Vehicle Age (Years)</span>
                <span className="control-value text-orange text-bold">{params.age}</span>
              </div>
              <input 
                type="range" name="age" className="slider" 
                min="0" max="15" step="0.5" 
                value={params.age} onChange={handleChange} 
              />
            </div>

            <div className="control-group">
              <div className="control-header">
                <span className="control-label">Charge Cycles</span>
                <span className="control-value text-orange text-bold">{params.cycles}</span>
              </div>
              <input 
                type="range" name="cycles" className="slider" 
                min="0" max="3000" step="50" 
                value={params.cycles} onChange={handleChange} 
              />
            </div>

            <div className="control-group">
              <div className="control-header">
                <span className="control-label">Daily Usage (km)</span>
                <span className="control-value text-orange text-bold">{params.dailyUsage}</span>
              </div>
              <input 
                type="range" name="dailyUsage" className="slider" 
                min="0" max="300" step="5" 
                value={params.dailyUsage} onChange={handleChange} 
              />
            </div>

            <div className="control-group" style={{ marginTop: 24 }}>
              <span className="control-label" style={{ display: 'block', marginBottom: 12 }}>Primary Charging Habit</span>
              <div className="mode-group">
                <button 
                  className={`mode-btn ${habits === 'gentle' ? 'active' : ''}`}
                  onClick={() => setHabits('gentle')}
                >
                  AC Slow
                </button>
                <button 
                  className={`mode-btn ${habits === 'balanced' ? 'active' : ''}`}
                  onClick={() => setHabits('balanced')}
                >
                  Mixed
                </button>
                <button 
                  className={`mode-btn ${habits === 'fast' ? 'active' : ''}`}
                  onClick={() => setHabits('fast')}
                >
                  DC Fast
                </button>
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
}
