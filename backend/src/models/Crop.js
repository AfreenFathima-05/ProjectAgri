const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true, index: true },
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', default: null },
    name: { type: String, required: [true, 'Crop name is required'], trim: true },
    variety: { type: String, default: 'Hybrid', trim: true },
    plantingDate: { type: Date, default: Date.now },
    stage: {
      type: String,
      enum: ['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening', 'Harvest'],
      default: 'Flowering',
    },
    dayOfCycle: { type: Number, default: 1, min: 1 },
    cycleDays: { type: Number, default: 110, min: 1 },
    targetMoistureMin: { type: Number, default: 45, min: 0, max: 100 },
    targetMoistureMax: { type: Number, default: 65, min: 0, max: 100 },
    healthScore: { type: Number, default: 90, min: 0, max: 100 },
    healthLabel: { type: String, default: 'Healthy canopy' },
    leafCondition: { type: String, default: 'Deep green foliage' },
    suitabilityScore: { type: Number, default: 90, min: 0, max: 100 },
    waterRequirementMmPerDay: { type: Number, default: 5.0, min: 0 },
    waterReceivedMmToday: { type: Number, default: 0, min: 0 },
    insights: [
      {
        title: String,
        text: String,
        status: { type: String, enum: ['good', 'warning', 'critical', 'info', 'neutral'], default: 'info' },
      },
    ],
  },
  { timestamps: true }
);

cropSchema.index({ user: 1, farm: 1 });

module.exports = mongoose.model('Crop', cropSchema);
