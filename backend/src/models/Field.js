const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    name: { type: String, required: [true, 'Field/zone name is required'], trim: true },
    crop: { type: String, default: 'Tomato', trim: true },
    areaM2: { type: Number, required: true, min: 1 },
    moisture: { type: Number, default: 60, min: 0, max: 100 },
    temperature: { type: Number, default: 28 },
    ph: { type: Number, default: 6.5, min: 0, max: 14 },
    ec: { type: Number, default: 1.1, min: 0 },
    waterUsedL: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['good', 'warning', 'critical', 'info', 'neutral'], default: 'good' },
    col: { type: Number, default: 0, min: 0 },
    row: { type: Number, default: 0, min: 0 },
    irrigating: { type: Boolean, default: false },
  },
  { timestamps: true }
);

fieldSchema.index({ farm: 1, user: 1 });

module.exports = mongoose.model('Field', fieldSchema);
