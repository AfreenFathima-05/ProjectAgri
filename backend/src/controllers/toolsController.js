const Advisory = require('../models/Advisory');
const Notification = require('../models/Notification');
const { recommendCrops, runWhatIfSimulation } = require('../services/agronomyService');
const { generateAdvisory } = require('../services/advisoryService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');

const simulateWhatIf = asyncHandler(async (req, res) => {
  const result = runWhatIfSimulation({
    moisture: Number(req.body.moisture),
    temperature: Number(req.body.temperature),
    humidity: Number(req.body.humidity),
    durationMin: Number(req.body.durationMin),
  });
  res.status(200).json({ success: true, data: result });
});

const getCropRecommendations = asyncHandler(async (req, res) => {
  const result = recommendCrops({
    soilType: req.body.soilType,
    ph: Number(req.body.ph),
    moisture: Number(req.body.moisture),
    temperature: Number(req.body.temperature),
    humidity: Number(req.body.humidity),
    sunlightHours: Number(req.body.sunlightHours),
  });
  res.status(200).json({ success: true, data: result });
});

const createAdvisory = asyncHandler(async (req, res) => {
  const language = req.body.language || req.user.language || 'en';
  const generated = generateAdvisory({
    language,
    category: req.body.category || 'daily',
    crop: req.body.cropContext || req.user.primaryCrop || 'Tomato',
    moisture: req.body.moisture !== undefined ? Number(req.body.moisture) : undefined,
    temperature: req.body.temperature !== undefined ? Number(req.body.temperature) : undefined,
    question: req.body.question,
  });

  const saved = await Advisory.create({
    user: req.user._id,
    farm: req.body.farm || null,
    language,
    category: generated.category,
    cropContext: generated.cropContext,
    question: generated.question,
    message: generated.message,
    isTemplateResponse: true,
    environmentContext: {
      moisture: req.body.moisture,
      temperature: req.body.temperature,
      humidity: req.body.humidity,
    },
  });

  res.status(201).json({ success: true, data: saved, tips: generated.tips });
});

const getAdvisories = asyncHandler(async (req, res) => {
  const language = req.query.language || req.user.language || 'en';
  const history = await Advisory.find({ user: req.user._id, language }).sort({ createdAt: -1 }).limit(30);
  const generated = generateAdvisory({
    language,
    category: req.query.category || 'daily',
    crop: req.user.primaryCrop || 'Tomato',
  });

  res.status(200).json({
    success: true,
    data: {
      language,
      tips: generated.tips,
      history,
    },
  });
});

const createNotification = asyncHandler(async (req, res) => {
  const notif = await Notification.create({
    user: req.user._id,
    farm: req.body.farm || null,
    title: req.body.title,
    message: req.body.message,
    category: req.body.category || 'alert',
    status: req.body.status || 'info',
  });
  res.status(201).json({ success: true, data: notif });
});

const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.read !== undefined) filter.read = req.query.read === 'true';

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);

  res.status(200).json({
    success: true,
    unreadCount,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: items,
  });
});

const markNotificationRead = asyncHandler(async (req, res, next) => {
  const read = req.body.read !== undefined ? Boolean(req.body.read) : true;
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read },
    { new: true }
  );
  if (!notif) return next(new AppError('Notification not found.', 404));
  res.status(200).json({ success: true, data: notif });
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
});

const deleteNotification = asyncHandler(async (req, res, next) => {
  const notif = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!notif) return next(new AppError('Notification not found.', 404));
  res.status(200).json({ success: true, message: 'Notification deleted.' });
});

module.exports = {
  simulateWhatIf,
  getCropRecommendations,
  createAdvisory,
  getAdvisories,
  createNotification,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
