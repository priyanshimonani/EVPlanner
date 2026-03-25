const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: String,
  lat: Number,
  lng: Number,
  power: Number,       // kW
  connectorType: String,
  pricePerKwh: Number,
  chargingTime: Number, // minutes
  cost: Number,         // INR
  suggestedCharge: Number, // %
  arrivalBattery: Number,  // %
});

const journeySchema = new mongoose.Schema(
  {
    source: { type: String, required: true },
    destination: { type: String, required: true },
    sourceLat: Number,
    sourceLng: Number,
    destLat: Number,
    destLng: Number,
    mode: { type: String, enum: ['balanced', 'cheap', 'fast'], default: 'balanced' },
    batteryPercent: Number,
    vehicleRange: Number,
    totalDistance: Number,  // km
    eta: String,
    totalCost: Number,      // INR
    stops: [stopSchema],
    polyline: String,
    isSaved: { type: Boolean, default: false },
    travelDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Journey', journeySchema);
