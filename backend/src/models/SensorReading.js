const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', default: null },
    sensor: { type: mongoose.Schema.Types.ObjectId, ref: 'Sensor', required: true, index: true },
    moisture: { type: Number, required: true, min: 0, max: 100 },
    temperature: { type: Number, required: true, min: -20, max: 70 },
    humidity: { type: Number, required: true, min: 0, max: 100 },
    ph: { type: Number, min: 0, max: 14, default: 6.5 },
    ec: { type: Number, min: 0, default: 1.1 },
    lightLux: { type: Number, min: 0, default: 0 },
    rainfallMm: { type: Number, min: 0, default: 0 },
    source: { type: String, enum: ['sensor', 'simulated'], default: 'sensor' },
    recordedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

sensorReadingSchema.index({ user: 1, recordedAt: -1 });

module.exports = mongoose.model('SensorReading', sensorReadingSchema);
