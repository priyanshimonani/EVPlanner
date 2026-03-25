import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { recalculateJourney } from '../api';
import './LiveJourney.css';

export default function LiveJourney() {
  const navigate = useNavigate();
  const { journeyResult, source, destination, currentBattery, setCurrentBattery,
    currentStopIndex, setCurrentStopIndex } = useStore();
  const [inputBattery, setInputBattery] = useState(currentBattery);
  const [recalcLoading, setRecalcLoading] = useState(false);
  const [recalcResult, setRecalcResult] = useState(null);

  if (!journeyResult) {
    return (
      <div className="page dark-empty">
        <div className="container center-content">
          <div className="icon-placeholder"></div>
          <h2 className="serif">No Active Journey</h2>
          <button className="btn btn-primary mt-32" onClick={() => navigate('/plan')}>Plan Journey</button>
        </div>
      </div>
    );
  }

  const stops = journeyResult.stops || [];
  const currentStop = stops[currentStopIndex];
  const nextStop = stops[currentStopIndex + 1];

  const handleRecalc = async () => {
    setRecalcLoading(true);
    setCurrentBattery(inputBattery);
    try {
      const res = await recalculateJourney({
        currentLat: currentStop?.lat || journeyResult.sourceLat,
        currentLng: currentStop?.lng || journeyResult.sourceLng,
        destLat: journeyResult.destLat,
        destLng: journeyResult.destLng,
        batteryPercent: inputBattery,
        vehicleRange: journeyResult.vehicleRange || 300,
        mode: journeyResult.mode,
      });
      setRecalcResult(res.data);
    } catch { }
    setRecalcLoading(false);
  };

  const markComplete = () => {
    if (currentStopIndex < stops.length - 1) {
      setCurrentStopIndex(currentStopIndex + 1);
    } else {
      navigate('/saved');
    }
  };

  return (
    <div className="live-page">
      {/* Background Map Simulation */}
      <div className="live-map-bg"></div>

      {/* Top HUD */}
      <motion.div className="live-hud glass-surface" initial={{ y: -50 }} animate={{ y: 0 }}>
        <div className="hud-route">
          <div className="pulse-dot"></div>
          <span className="text-orange text-bold">Drive Mode Active</span>
        </div>
        <div className="hud-dest">
          <span className="text-muted">Heading to</span>
          <span className="serif" style={{ fontSize: '1.4rem' }}>{nextStop ? nextStop.name : destination}</span>
        </div>
        <button className="btn btn-dark btn-sm rounded-btn" onClick={() => navigate('/results')}>Exit Navigation</button>
      </motion.div>

      {/* Middle Map Data Pills */}
      <motion.div className="data-pills-container" layout>
        <div className="glass data-pill">
          <span className="pill-val">{currentBattery}%</span>
          <span className="pill-lbl">Battery</span>
        </div>
        <div className="glass data-pill">
          <span className="pill-val text-orange">
             {nextStop ? `${nextStop.arrivalBattery}%` : 'Arrival'}
          </span>
          <span className="pill-lbl">Est. SoC</span>
        </div>
      </motion.div>

      {/* Persistent Alternative Suggestion Pill */}
      <motion.button 
        className="suggest-alt-btn glass-surface"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="text-orange text-bold text-sm">Suggest Alternative</span>
      </motion.button>

      {/* Bottom Floating Recalculation Hub */}
      <motion.div 
        className="live-bottom-hub glass-surface"
        initial={{ y: 100 }} animate={{ y: 0 }}
      >
        
        {recalcResult && (
          <motion.div className="recalc-notice text-orange text-bold text-sm mb-16" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            Route Updated: Map snapped to {recalcResult.stops?.length || 0} new stops.
          </motion.div>
        )}

        <div className="hub-top-row mb-16">
           <span className="text-muted text-sm text-bold" style={{ textTransform: 'uppercase' }}>Update Battery to Recalculate</span>
           <span className="text-orange text-bold" style={{ fontSize: '1.2rem' }}>{inputBattery}%</span>
        </div>
        
        <div className="hub-controls">
           <input 
             type="range" className="slider thick-slider" style={{ flex: 1 }}
             min={5} max={100} step={1} value={inputBattery}
             onChange={(e) => setInputBattery(+e.target.value)} 
           />
           <button className="btn btn-ghost btn-sm" onClick={handleRecalc} disabled={recalcLoading}>
             {recalcLoading ? 'Updating' : 'Update Map'}
           </button>
        </div>

        <div className="action-row mt-24">
          <button className="btn btn-primary w-full" onClick={markComplete}>
            {currentStopIndex < stops.length - 1 ? 'Mark Arrived at Stop' : 'Complete Journey'}
          </button>
        </div>

        {/* Progress Line */}
        <div className="stop-progress mt-24 mb-8">
          <div className="flex justify-between text-xs text-muted text-bold">
             <span>Start</span>
             <span>Stop {currentStopIndex + 1} of {stops.length || 1}</span>
             <span>End</span>
          </div>
          <div className="track-bar mt-8">
            <div className="track-fill"
              style={{ width: `${((currentStopIndex) / (stops.length || 1)) * 100}%` }} />
          </div>
        </div>

      </motion.div>
    </div>
  );
}
