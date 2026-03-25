import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { saveJourney } from '../api';
import './Results.css';

export default function Results() {
  const navigate = useNavigate();
  const { journeyResult, source, destination } = useStore();
  const [excludedStops, setExcludedStops] = useState([]);
  const [saved, setSaved] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [swapStopIndex, setSwapStopIndex] = useState(null);

  if (!journeyResult) {
    return (
      <div className="page dark-empty">
        <div className="container center-content">
          <div className="icon-placeholder"></div>
          <h2 className="serif">No Journey Planned</h2>
          <button className="btn btn-primary mt-32" onClick={() => navigate('/plan')}>Plan Journey</button>
        </div>
      </div>
    );
  }

  const { totalDistance, eta, stops: resultStops = [] } = journeyResult;

  const toggleStop = (idx) => {
    setExcludedStops((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const openDrawer = (idx) => {
    setSwapStopIndex(idx);
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    try { await saveJourney(journeyResult._id); } catch {}
    setSaved(true);
  };

  const activeStops = resultStops.filter((_, i) => !excludedStops.includes(i));
  const adjustedCost = activeStops.reduce((s, st) => s + (st.cost || 0), 0);

  return (
    <div className="page planning-page">
      <div className="results-layout">
        
        {/* Left Sidebar Timeline */}
        <motion.div 
          className="results-sidebar"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Summary Panel */}
          <div className="summary-panel glass-surface">
            <div className="route-header">
              <span className="text-orange text-bold">{source}</span>
              <span className="route-divider"></span>
              <span className="text-orange text-bold">{destination}</span>
            </div>
            
            <div className="stats-row mt-16">
              <div className="stat-box">
                <span className="stat-val">{totalDistance} <small>km</small></span>
                <span className="stat-lbl">Distance</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{eta}</span>
                <span className="stat-lbl">Time</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">INR {adjustedCost}</span>
                <span className="stat-lbl">Cost</span>
              </div>
            </div>

            <div className="action-row mt-24">
              <button className="btn btn-primary w-full" onClick={() => navigate('/live')}>Start Navigation</button>
              <div className="flex gap-8 w-full mt-8">
                <button className="btn btn-dark w-full" onClick={handleSave} disabled={saved}>
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button className="btn btn-dark w-full" onClick={() => navigate('/plan')}>Edit</button>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="timeline-container mt-32">
             <h3 className="serif text-muted mb-24">Charging Itinerary</h3>

             <div className="timeline-nodes">
               {/* Source */}
               <div className="node-item">
                 <div className="node-marker solid"></div>
                 <div className="node-card glass">
                    <div className="text-bold">{source}</div>
                    <div className="text-xs text-muted mt-4">Departure</div>
                 </div>
               </div>

               <AnimatePresence>
                 {resultStops.map((stop, i) => {
                    const isExcluded = excludedStops.includes(i);
                    return (
                      <motion.div 
                        key={stop._id || i}
                        layout
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: isExcluded ? 0.4 : 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ layout: { type: "spring", stiffness: 300, damping: 30 } }}
                        className={`node-item ${isExcluded ? 'excluded' : ''}`}
                      >
                        <div className="node-marker"></div>
                        <div className="node-card glass">
                          
                          <div className="node-card-header">
                            <span className="text-bold">{stop.name || `Charger ${i + 1}`}</span>
                            
                            <div className="flex items-center gap-12">
                              {/* Swap Icon */}
                              <button className="icon-btn" onClick={() => openDrawer(i)} aria-label="Swap">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 16V4M7 4L3 8M7 4L11 8M17 8V20M17 20L21 16M17 20L13 16"/></svg>
                              </button>
                              
                              {/* Circular Checkbox */}
                              <div 
                                className={`circular-checkbox ${!isExcluded ? 'checked' : ''}`}
                                onClick={() => toggleStop(i)}
                              >
                                {!isExcluded && <div className="inner-dot"></div>}
                              </div>
                            </div>
                          </div>

                          <AnimatePresence mode="popLayout">
                            {!isExcluded && (
                              <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="node-details mt-16"
                              >
                                <div className="pill-row">
                                  <span className="pill pill-orange">{stop.power} kW</span>
                                  <span className="pill pill-dark">Arrive {stop.arrivalBattery}%</span>
                                  <span className="pill pill-dark">Charge to {stop.suggestedCharge}%</span>
                                </div>
                                <div className="detail-row text-xs mt-12">
                                  <span className="text-muted">{stop.chargingTime} min</span>
                                  <span className="text-orange text-bold">INR {stop.cost}</span>
                                  <span className="text-muted">{stop.connectorType}</span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                        </div>
                      </motion.div>
                    );
                 })}
               </AnimatePresence>

               {/* Destination */}
               <div className="node-item">
                 <div className="node-marker solid"></div>
                 <div className="node-card glass">
                    <div className="text-bold">{destination}</div>
                    <div className="text-xs text-muted mt-4">Arrival</div>
                 </div>
               </div>

             </div>
          </div>
        </motion.div>

        {/* Right Map Placeholder */}
        <div className="planning-map-area">
          <div className="map-overlay-text">
             <h3 className="serif">Custom Dark-Matte Mapbox map</h3>
             <p className="text-muted mt-16 text-sm">Thick solid orange route line</p>
          </div>
        </div>
        
      </div>

      {/* Alternative Swap Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div 
              className="drawer-backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div 
              className="side-drawer glass-surface"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <div className="drawer-header">
                <h3 className="serif">Alternative Chargers</h3>
                <button className="close-btn" onClick={() => setDrawerOpen(false)}>×</button>
              </div>
              <div className="drawer-content mt-24">
                 <p className="text-muted text-sm mb-16">Sorted by Cheapest & Fastest</p>
                 <div className="glass padding-16 mb-16 drawer-card">
                    <span className="text-bold">Zeon Fast Charge</span>
                    <div className="pill pill-orange mt-8">50 kW</div>
                    <p className="text-xs text-muted mt-8">INR 18/kWh • 2.5km away</p>
                    <button className="btn btn-dark btn-sm w-full mt-12">Select this stop</button>
                 </div>
                 <div className="glass padding-16 drawer-card">
                    <span className="text-bold">Tata Power Ultra</span>
                    <div className="pill pill-orange mt-8">120 kW</div>
                    <p className="text-xs text-muted mt-8">INR 22/kWh • 4km away</p>
                    <button className="btn btn-dark btn-sm w-full mt-12">Select this stop</button>
                 </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
