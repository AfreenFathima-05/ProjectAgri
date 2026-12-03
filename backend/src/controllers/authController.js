const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getDBStatus } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new AppError('JWT_SECRET is not configured on the server.', 500);
  return jwt.sign({ id: userId }, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function ensureDb(next) {
  if (!getDBStatus().connected) {
    next(new AppError('Database is not connected. Configure MONGODB_URI in .env.', 503));
    return false;
  }
  return true;
}

const register = asyncHandler(async (req, res, next) => {
  if (!ensureDb(next)) return;

  const { farmerName, email, password, farmName, farmLocation, farmAreaHa, primaryCrop, language } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return next(new AppError('Email is already registered.', 409));

  const user = await User.create({
    farmerName,
    email,
    password,
    farmName,
    farmLocation,
    farmAreaHa,
    primaryCrop,
    language,
  });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    message: 'User registered successfully.',
    token,
    user,
  });
});

const login = asyncHandler(async (req, res, next) => {
  if (!ensureDb(next)) return;

  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return next(new AppError('Invalid email or password.', 401));
  }
  if (user.authProvider === 'google' && !user.password) {
    return next(new AppError('This account uses Google Sign-In. Please click "Continue with Google".', 400));
  }
  if (!(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const token = signToken(user._id);
  const safeUser = user.toJSON();

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    token,
    user: safeUser,
  });
});

/**
 * Google Sign-In handler.
 * If GOOGLE_CLIENT_ID is configured and idToken is sent, verifies via Google's tokeninfo endpoint.
 * In development without GOOGLE_CLIENT_ID, supports clearly labelled demo Google sign-in.
 */
const googleAuth = asyncHandler(async (req, res, next) => {
  if (!ensureDb(next)) return;

  const { idToken, email, farmerName, avatarUrl } = req.body;
  const configuredClientId = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID.trim();
  let resolvedEmail = email;
  let resolvedName = farmerName;
  let resolvedGoogleId = null;
  let resolvedAvatar = avatarUrl || '';
  let isDemoGoogleAuth = false;

  if (configuredClientId && idToken) {
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!verifyRes.ok) {
      return next(new AppError('Google ID token verification failed.', 401));
    }
    const payload = await verifyRes.json();
    if (payload.aud !== configuredClientId) {
      return next(new AppError('Google token audience mismatch.', 401));
    }
    resolvedEmail = payload.email;
    resolvedName = payload.name || payload.email.split('@')[0];
    resolvedGoogleId = payload.sub;
    resolvedAvatar = payload.picture || '';
  } else {
    if (process.env.NODE_ENV === 'production' && !configuredClientId) {
      return next(new AppError('GOOGLE_CLIENT_ID is not configured on the server.', 503));
    }
    if (!resolvedEmail) {
      return next(new AppError('Email is required for Google Sign-In.', 400));
    }
    isDemoGoogleAuth = true;
    resolvedName = resolvedName || resolvedEmail.split('@')[0];
    resolvedGoogleId = `demo-google-${resolvedEmail}`;
  }

  let user = await User.findOne({ email: resolvedEmail.toLowerCase() });
  if (!user) {
    user = await User.create({
      farmerName: resolvedName,
      email: resolvedEmail.toLowerCase(),
      authProvider: 'google',
      googleId: resolvedGoogleId,
      avatarUrl: resolvedAvatar,
    });
  } else {
    user.googleId = user.googleId || resolvedGoogleId;
    if (resolvedAvatar && !user.avatarUrl) user.avatarUrl = resolvedAvatar;
    await user.save();
  }

  const token = signToken(user._id);
  res.status(200).json({
    success: true,
    isDemoGoogleAuth,
    message: isDemoGoogleAuth
      ? 'Signed in with Demo Google Account (configure GOOGLE_CLIENT_ID for live Google OAuth).'
      : 'Signed in with Google successfully.',
    token,
    user,
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = [
    'farmerName',
    'farmName',
    'farmLocation',
    'farmAreaHa',
    'primaryCrop',
    'language',
    'enable3D',
    'moistureMin',
    'moistureMax',
    'notifications',
  ];

  const updates = {};
  for (const key of allowedFields) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: updated,
  });
});

const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = { register, login, googleAuth, getMe, updateMe, changePassword };
