import axios from 'axios';

const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

const api = axios.create({ baseURL: BASE });

export const planJourney = (data) => api.post('/api/journey/plan', data);
export const recalculateJourney = (data) => api.post('/api/journey/recalculate', data);
export const getRoute = (coordinates) => api.post('/api/journey/get-route', { coordinates });

export const getStations = (params) => api.get('/api/stations', { params });

export const calcBatteryHealth = (data) => api.post('/api/battery/health', data);

export const getSavedJourneys = () => api.get('/api/saved');
export const saveJourney = (journeyId) => api.post('/api/saved', { journeyId });
export const deleteSavedJourney = (id) => api.delete(`/api/saved/${id}`);

export const getVehicles = () => api.get('/api/vehicles');
export const createVehicle = (data) => api.post('/api/vehicles', data);
export const setDefaultVehicle = (id) => api.put(`/api/vehicles/${id}/default`);
export const deleteVehicle = (id) => api.delete(`/api/vehicles/${id}`);

export default api;
