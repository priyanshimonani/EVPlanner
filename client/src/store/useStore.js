import { create } from 'zustand';

const useStore = create((set, get) => ({
  // Vehicle
  vehicles: [],
  selectedVehicle: null,
  setVehicles: (vehicles) => set({ vehicles }),
  setSelectedVehicle: (v) => set({ selectedVehicle: v }),

  // Battery health
  batteryHealth: null,
  setBatteryHealth: (h) => set({ batteryHealth: h }),

  // Journey form
  source: '',
  destination: '',
  sourceLat: null,
  sourceLng: null,
  destLat: null,
  destLng: null,
  batterySoC: 80,
  mode: 'balanced',
  connectorFilter: 'CCS2',

  setSource: (s) => set({ source: s }),
  setDestination: (d) => set({ destination: d }),
  setSourceCoords: (lat, lng) => set({ sourceLat: lat, sourceLng: lng }),
  setDestCoords: (lat, lng) => set({ destLat: lat, destLng: lng }),
  setBatterySoC: (v) => set({ batterySoC: v }),
  setMode: (m) => set({ mode: m }),
  setConnectorFilter: (c) => set({ connectorFilter: c }),

  // Journey result
  journeyResult: null,
  stops: [],
  setJourneyResult: (r) => set({ journeyResult: r, stops: r?.stops || [] }),
  setStops: (stops) => set({ stops }),

  // Live journey
  currentStopIndex: 0,
  currentBattery: 80,
  setCurrentStopIndex: (i) => set({ currentStopIndex: i }),
  setCurrentBattery: (b) => set({ currentBattery: b }),

  // Saved journeys
  savedJourneys: [],
  setSavedJourneys: (j) => set({ savedJourneys: j }),

  // Loading
  isLoading: false,
  setLoading: (v) => set({ isLoading: v }),
}));

export default useStore;
