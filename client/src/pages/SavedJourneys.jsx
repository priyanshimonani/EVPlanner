import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { getSavedJourneys, deleteSavedJourney } from '../api';
import './SavedJourneys.css';

export default function SavedJourneys() {
  const navigate = useNavigate();
  const { setJourneyResult, setSource, setDestination, setStops } = useStore();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await getSavedJourneys();
      setHistory(data.journeys);
    } catch {
      setHistory([]);
    }
    setLoading(false);
  };

  const handleResume = (journey) => {
    setJourneyResult(journey);
    setSource(journey.source);
    setDestination(journey.destination);
    setStops(journey.stops || []);
    navigate('/results');
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteSavedJourney(id);
      setHistory(history.filter(h => h._id !== id));
    } catch {}
  };

  if (loading) {
    return (
      <div className="page dark-empty">
        <div className="spinner mt-32"></div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="page dark-empty">
        <div className="container center-content">
          <div className="empty-icon text-muted" style={{ fontSize: '2rem' }}>0</div>
          <h2 className="serif">No Saved Journeys</h2>
          <p className="text-muted mt-8 mb-24">Trips you save will appear here in a filmstrip.</p>
          <button className="btn btn-primary" onClick={() => navigate('/plan')}>Plan a Journey</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page filmstrip-page">
      <div className="container" style={{ maxWidth: '1400px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        
        <div className="filmstrip-header">
          <h2 className="serif" style={{ fontSize: '3rem' }}>Your Journeys</h2>
          <p className="text-muted mt-8">Swipe to browse your saved itineraries</p>
        </div>

        {/* Filmstrip Scroll Area */}
        <div className="filmstrip-container mt-32">
          <AnimatePresence>
            {history.map((j) => (
              <motion.div 
                key={j._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, width: 0, margin: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="filmstrip-card glass"
              >
                
                <div className="card-top">
                  <div className="route-tags">
                     <span className="pill pill-dark mode-tag">{j.mode}</span>
                  </div>
                  <button className="delete-btn-corner" onClick={(e) => handleDelete(j._id, e)}>Delete</button>
                </div>

                <div className="card-middle mt-24">
                  <h3 className="serif text-orange">{j.source}</h3>
                  <div className="card-divider"></div>
                  <h3 className="serif">{j.destination}</h3>
                </div>

                <div className="card-stats mt-24">
                  <div className="stat-sm">
                    <span className="stat-sm-val">{j.totalDistance} km</span>
                    <span className="stat-sm-lbl">Distance</span>
                  </div>
                  <div className="stat-sm">
                    <span className="stat-sm-val">{j.stops?.length || 0}</span>
                    <span className="stat-sm-lbl">Stops</span>
                  </div>
                  <div className="stat-sm">
                    <span className="stat-sm-val">INR {j.totalCost || 0}</span>
                    <span className="stat-sm-lbl">Est. Cost</span>
                  </div>
                </div>

                <div className="card-bottom mt-32">
                  <button className="btn btn-primary w-full" onClick={() => handleResume(j)}>
                    View Itinerary
                  </button>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
          {/* Spacer to allow scrolling past the last item slightly */}
          <div className="filmstrip-spacer"></div>
        </div>

      </div>
    </div>
  );
}
