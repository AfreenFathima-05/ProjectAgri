const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', default: null },
    name: { type: String, required: [true, 'Sensor name is required'], trim: true },
    zoneName: { type: String, default: 'Zone A1', trim: true },
    type: { type: String, default: 'Soil moisture & temp', trim: true },
    category: {
      type: String,
      enum: ['soil', 'temperature', 'humidity', 'light', 'camera', 'controller'],
      default: 'soil',
    },
    depthCm: { type: Number, default: 20, min: 0 },
    protocol: { type: String, default: 'LoRaWAN', trim: true },
    readingMoisture: { type: Number, default: 0, min: 0, max: 100 },
    readingLabel: { type: String, default: 'No reading yet' },
    battery: { type: Number, default: 100, min: 0, max: 100 },
    signal: { type: Number, default: 100, min: 0, max: 100 },
    online: { type: Boolean, default: true },
    status: { type: String, enum: ['good', 'warning', 'critical', 'info', 'neutral'], default: 'good' },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

sensorSchema.index({ user: 1, farm: 1, category: 1 });

module.exports = mongoose.model('Sensor', sensorSchema);
