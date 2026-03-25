const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true },
    model: { type: String, required: true },
    batteryCapacity: { type: Number, required: true }, // kWh
    range: { type: Number, required: true },            // km
    connectorType: {
      type: String,
      enum: ['CCS1', 'CCS2', 'CHAdeMO', 'Type2', 'GB/T', 'Tesla'],
      default: 'CCS2',
    },
    isDefault: { type: Boolean, default: false },
    color: { type: String, default: '#FF5F1F' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
