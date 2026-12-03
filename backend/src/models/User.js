const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    farmerName: { type: String, required: [true, 'Farmer name is required'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [
        function passwordRequired() {
          return this.authProvider === 'local';
        },
        'Password is required',
      ],
      minlength: 6,
      select: false,
    },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: { type: String, default: null, index: true },
    avatarUrl: { type: String, default: '' },
    role: { type: String, enum: ['farmer', 'agronomist', 'admin'], default: 'farmer' },
    farmName: { type: String, default: 'North Plot Demo Farm', trim: true },
    farmLocation: { type: String, default: 'Coimbatore Region, Tamil Nadu', trim: true },
    farmAreaHa: { type: Number, default: 2.4, min: 0 },
    primaryCrop: { type: String, default: 'Tomato (Hybrid)', trim: true },
    language: { type: String, enum: ['en', 'ta', 'hi'], default: 'en' },
    enable3D: { type: Boolean, default: true },
    moistureMin: { type: Number, default: 45, min: 0, max: 100 },
    moistureMax: { type: Number, default: 65, min: 0, max: 100 },
    notifications: {
      criticalMoisture: { type: Boolean, default: true },
      diseaseAlerts: { type: Boolean, default: true },
      edgeOffline: { type: Boolean, default: true },
      dailySummary: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.password || !this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
