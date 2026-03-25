import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';
import { getVehicles, createVehicle, deleteVehicle } from '../api';
import './VehicleGarage.css';

const INDIAN_EVS = [
  { brand: 'Tata', model: 'Nexon EV', batteryCapacity: 40.5, range: 465, connectorType: 'CCS2' },
  { brand: 'MG', model: 'ZS EV', batteryCapacity: 50.3, range: 461, connectorType: 'CCS2' },
  { brand: 'Hyundai', model: 'Ioniq 5', batteryCapacity: 72.6, range: 631, connectorType: 'CCS2' },
  { brand: 'Mahindra', model: 'XUV400', batteryCapacity: 39.4, range: 456, connectorType: 'CCS2' },
  { brand: 'BYD', model: 'Atto 3', batteryCapacity: 60.48, range: 521, connectorType: 'CCS2' },
  { brand: 'Kia', model: 'EV6', batteryCapacity: 77.4, range: 708, connectorType: 'CCS2' }
];

export default function VehicleGarage() {
  const { vehicles, setVehicles, selectedVehicle, setSelectedVehicle } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const { data } = await getVehicles();
      setVehicles(data.vehicles);
      if (data.vehicles.length && !selectedVehicle) {
        setSelectedVehicle(data.vehicles[0]);
      }
    } catch {
      setVehicles([]);
    }
    setLoading(false);
  };

  const handleAddPreset = async (preset) => {
    try {
      const { data } = await createVehicle(preset);
      setVehicles([...vehicles, data.vehicle]);
      setShowAdd(false);
      if (!selectedVehicle) setSelectedVehicle(data.vehicle);
    } catch { }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteVehicle(id);
      const remaining = vehicles.filter(v => v._id !== id);
      setVehicles(remaining);
      if (selectedVehicle?._id === id) {
        setSelectedVehicle(remaining[0] || null);
      }
    } catch { }
  };

  return (
    <div className="page">
      <div className="container" style={{ paddingBottom: 60 }}>
        
        <div className="garage-header">
          <div>
            <h2 className="serif">My Garage</h2>
            <p className="text-muted" style={{ marginTop: 8 }}>Select or add a vehicle to plan routes accurately</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
            {showAdd ? 'Close' : 'Add Vehicle'}
          </button>
        </div>

        <AnimatePresence>
          {showAdd && (
            <motion.div 
              className="glass preset-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <h3 className="serif text-muted mb-16">Quick Add Popular Models</h3>
              <div className="preset-grid">
                {INDIAN_EVS.map((ev, i) => (
                  <button 
                    key={i} 
                    className="btn btn-dark preset-btn"
                    onClick={() => handleAddPreset(ev)}
                  >
                    <span className="text-bold">{ev.brand}</span> {ev.model}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="spinner" style={{ marginTop: 60 }} />
        ) : vehicles.length === 0 ? (
          <div className="glass garage-empty">
             <div className="empty-icon"></div>
            <h3>No vehicles yet</h3>
            <p className="text-muted" style={{ marginTop: 8, marginBottom: 24 }}>Add an EV to estimate range and charging costs accurately.</p>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>Choose Vehicle</button>
          </div>
        ) : (
          <div className="garage-grid">
            <AnimatePresence>
              {vehicles.map((v, i) => {
                const isSelected = selectedVehicle?._id === v._id;
                return (
                  <motion.div
                    key={v._id || i}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`glass-pedestal ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedVehicle(v)}
                  >
                    {isSelected && <div className="active-badge">Selected</div>}
                    
                    <button className="delete-btn" onClick={(e) => handleDelete(v._id, e)}>Delete</button>

                    <div className="pedestal-car-placeholder">
                       {/* High quality PNG representation mock */}
                       <div className="car-shape"></div>
                    </div>
                    
                    <div className="pedestal-content">
                      <h3 className="serif">{v.brand} {v.model}</h3>
                      <div className="pedestal-chips mt-16">
                        <span className="pill pill-orange">Capacity: {v.batteryCapacity} kWh</span>
                        <span className="pill pill-dark">Range: {v.range} km</span>
                        <span className="pill pill-dark">{v.connectorType}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

      </div>
    </div>
  );
}
