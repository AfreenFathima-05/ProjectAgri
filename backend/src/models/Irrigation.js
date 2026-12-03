const mongoose = require('mongoose');

const irrigationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', default: null },
    zone: { type: String, required: true, trim: true },
    action: { type: String, enum: ['Irrigate', 'Hold', 'Delay'], required: true },
    mode: { type: String, enum: ['auto', 'manual'], default: 'auto' },
    // Safe default-off state for any future hardware integration; software simulation only.
    commandStatus: { type: String, enum: ['OFF', 'ON_SIMULATED', 'SCHEDULED'], default: 'OFF' },
    manualOverride: { type: Boolean, default: false },
    isSimulated: { type: Boolean, default: true },
    durationMin: { type: Number, default: 0, min: 0 },
    waterEstimateL: { type: Number, default: 0, min: 0 },
    confidence: { type: Number, default: 80, min: 0, max: 100 },
    moistureAtDecision: { type: Number, required: true, min: 0, max: 100 },
    edgeLatencyMs: { type: Number, default: 18, min: 0 },
    reasons: [{ type: String }],
    factors: [
      {
        label: String,
        value: String,
        impact: String,
        weightPct: Number,
        status: { type: String, enum: ['good', 'warning', 'critical', 'info', 'neutral'], default: 'info' },
      },
    ],
    schedule: {
      time: { type: String, default: '06:30' },
      days: { type: String, default: 'Daily' },
      active: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

irrigationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Irrigation', irrigationSchema);
