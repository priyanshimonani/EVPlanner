import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './pages/Hero';
import VehicleGarage from './pages/VehicleGarage';
import BatteryHealth from './pages/BatteryHealth';
import JourneyPlanning from './pages/JourneyPlanning';
import Results from './pages/Results';
import LiveJourney from './pages/LiveJourney';
import SavedJourneys from './pages/SavedJourneys';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Hero />} />
        <Route path="/garage" element={<VehicleGarage />} />
        <Route path="/battery" element={<BatteryHealth />} />
        <Route path="/plan" element={<JourneyPlanning />} />
        <Route path="/results" element={<Results />} />
        <Route path="/live" element={<LiveJourney />} />
        <Route path="/saved" element={<SavedJourneys />} />
      </Routes>
    </BrowserRouter>
  );
}
