const mongoose = require('mongoose');

const advisorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', default: null },
    language: { type: String, enum: ['en', 'ta', 'hi'], default: 'en' },
    category: { type: String, enum: ['daily', 'irrigation', 'protection', 'seasonal', 'chat'], default: 'daily' },
    cropContext: { type: String, default: 'Tomato', trim: true },
    question: { type: String, default: '' },
    message: { type: String, required: true },
    isTemplateResponse: { type: Boolean, default: true },
    environmentContext: {
      moisture: Number,
      temperature: Number,
      humidity: Number,
    },
  },
  { timestamps: true }
);

advisorySchema.index({ user: 1, language: 1, createdAt: -1 });

module.exports = mongoose.model('Advisory', advisorySchema);
