const mongoose = require('mongoose');

const farmSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Farm name is required'], trim: true, maxlength: 100 },
    location: { type: String, required: [true, 'Farm location is required'], trim: true },
    areaHa: { type: Number, required: true, min: 0.01 },
    primaryCrop: { type: String, default: 'Tomato', trim: true },
    soilType: { type: String, enum: ['Loam', 'Sandy Loam', 'Clay Loam', 'Red Soil', 'Black Soil'], default: 'Loam' },
    irrigationType: { type: String, enum: ['Drip', 'Sprinkler', 'Surface', 'Mixed'], default: 'Drip' },
    edgeGatewayName: { type: String, default: 'AgriEdge-GW01', trim: true },
    status: { type: String, enum: ['active', 'idle', 'maintenance'], default: 'active' },
  },
  { timestamps: true }
);

farmSchema.index({ user: 1, name: 1 });

module.exports = mongoose.model('Farm', farmSchema);
