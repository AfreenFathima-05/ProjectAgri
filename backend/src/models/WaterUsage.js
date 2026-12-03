const mongoose = require('mongoose');

const waterUsageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', default: null },
    irrigation: { type: mongoose.Schema.Types.ObjectId, ref: 'Irrigation', default: null },
    zone: { type: String, required: true, trim: true },
    litres: { type: Number, required: true, min: 0 },
    baselineLitres: { type: Number, default: 0, min: 0 },
    durationMin: { type: Number, default: 0, min: 0 },
    mode: { type: String, enum: ['Auto (Edge AI)', 'Manual Demo'], default: 'Auto (Edge AI)' },
    recordedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

waterUsageSchema.index({ user: 1, recordedAt: -1 });

module.exports = mongoose.model('WaterUsage', waterUsageSchema);
