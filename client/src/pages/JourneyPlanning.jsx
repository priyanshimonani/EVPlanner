import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { planJourney } from '../api';
import './JourneyPlanning.css';

const MODES = [
  { id: 'cheap', label: 'Pocket Friendly', desc: 'Lowest charging cost' },
  { id: 'balanced', label: 'Balanced', desc: 'Cost + time optimized' },
  { id: 'fast', label: 'Fast Mode', desc: 'Minimize travel time' }
];

export default function JourneyPlanning() {
  const navigate = useNavigate();
  const { source, setSource, destination, setDestination, 
          currentBattery, setCurrentBattery,
          selectedVehicle, setJourneyResult, setStops } = useStore();

  const [mode, setMode] = useState('balanced');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePlan = async (e) => {
    e.preventDefault();
    if (!source || !destination) {
      setError('Please enter source and destination');
      return;
    }
    if (!selectedVehicle) {
      setError('Please add a vehicle in My Garage first');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const { data } = await planJourney({
        source, destination, batteryPercent: currentBattery, mode,
        vehicle: { range: selectedVehicle.range, connector: selectedVehicle.connectorType }
      });
      setJourneyResult(data);
      setStops(data.stops || []);
      navigate('/results');
    } catch (err) {
      setError('Failed to plan journey. Check console.');
    }
    setLoading(false);
  };

  const handleSwap = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  return (
    <div className="page planning-page">
      <div className="planning-layout">
        
        {/* Left Sidebar Console */}
        <motion.div 
          className="planning-sidebar glass-panel"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="sidebar-header">
            <h2 className="serif">Plan Journey</h2>
          </div>

          <form onSubmit={handlePlan} className="planning-form">
            
            {/* Transparent Inputs */}
            <div className="waypoint-group">
              <div className="waypoint-line"></div>
              <div className="input-group">
                <span className="input-label text-muted">Source</span>
                <input 
                  className="input input-transparent" 
                  value={source} 
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. Mumbai"
                />
              </div>

              <div className="swap-wrapper">
                <button type="button" className="swap-btn" onClick={handleSwap}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v12"/><path d="M11 18l-4 4-4-4"/><path d="M17 14V2"/><path d="M13 6l4-4 4 4"/></svg>
                </button>
              </div>

              <div className="input-group">
                <span className="input-label text-muted">Destination</span>
                <input 
                  className="input input-transparent" 
                  value={destination} 
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Pune"
                />
              </div>
            </div>

            {/* Thick SoC Slider */}
            <div className="block-group mt-32">
              <div className="flex justify-between items-center mb-16">
                <span className="input-label text-muted">Starting Battery</span>
                <span className="text-orange text-bold" style={{ fontSize: '1.25rem' }}>{currentBattery}%</span>
              </div>
              <input 
                type="range" 
                className="slider thick-slider" 
                min="5" max="100" step="1" 
                value={currentBattery} 
                onChange={(e) => setCurrentBattery(+e.target.value)} 
              />
            </div>

            {/* Mode Selector */}
            <div className="block-group mt-32">
              <span className="input-label text-muted mb-16" style={{ display: 'block' }}>Optimization Mode</span>
              <div className="mode-stack">
                {MODES.map((m) => {
                  const isActive = mode === m.id;
                  return (
                    <button 
                      key={m.id} 
                      type="button" 
                      onClick={() => setMode(m.id)}
                      className={`mode-card ${isActive ? 'active ' + m.id : ''}`}
                    >
                      <div className="mode-card-content">
                        <span className="mode-label">{m.label}</span>
                        <span className="mode-desc">{m.desc}</span>
                      </div>
                      {isActive && <div className="mode-check"></div>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="block-group mt-32">
              <span className="input-label text-muted mb-16" style={{ display: 'block' }}>Vehicle Profile</span>
              {selectedVehicle ? (
                <div className="vehicle-badge glass">
                   <div className="flex-col">
                      <span className="text-bold">{selectedVehicle.brand} {selectedVehicle.model}</span>
                      <span className="text-xs text-muted">{selectedVehicle.range} km • {selectedVehicle.connectorType}</span>
                   </div>
                   <button type="button" className="btn btn-dark btn-sm" onClick={() => navigate('/garage')}>Change</button>
                </div>
              ) : (
                <div className="vehicle-badge glass error-border">
                   <span className="text-xs text-muted">No vehicle selected</span>
                   <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/garage')}>Add</button>
                </div>
              )}
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="error-text">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" className="btn btn-primary btn-lg w-full mt-32 plan-submit-btn" disabled={loading}>
              {loading ? <div className="spinner-small"></div> : 'Generate Route'}
            </button>
          </form>
        </motion.div>

        {/* Right Map Placeholder */}
        <div className="planning-map-area">
          <div className="map-overlay-text">
             <h3 className="serif">Enter source & destination to preview route</h3>
             <p className="text-muted mt-16 text-sm">Live Mapbox map will initialize here</p>
          </div>
        </div>

      </div>
    </div>
  );
}
