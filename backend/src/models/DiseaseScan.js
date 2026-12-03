const mongoose = require('mongoose');

const diseaseScanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', default: null },
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', default: null },
    imageName: { type: String, required: true },
    imagePath: { type: String, required: true },
    imageUrl: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSizeBytes: { type: Number, required: true },
    cropName: { type: String, default: 'Tomato', trim: true },
    disease: { type: String, required: true },
    // Null unless supplied by a real external AI model (never fabricated as real AI output)
    confidence: { type: Number, default: null, min: 0, max: 100 },
    isDemoResult: { type: Boolean, default: true },
    modelConfigured: { type: Boolean, default: false },
    severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Unknown'], default: 'Unknown' },
    status: { type: String, enum: ['good', 'warning', 'critical', 'info', 'neutral'], default: 'info' },
    symptoms: [{ type: String }],
    recommendations: [{ type: String }],
    scannedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

diseaseScanSchema.index({ user: 1, scannedAt: -1 });

module.exports = mongoose.model('DiseaseScan', diseaseScanSchema);
