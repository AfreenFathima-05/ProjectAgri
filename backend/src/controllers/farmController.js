const Farm = require('../models/Farm');
const Field = require('../models/Field');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');

const createFarm = asyncHandler(async (req, res) => {
  const farm = await Farm.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: farm });
});

const getFarms = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id };
  const [farms, total] = await Promise.all([
    Farm.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Farm.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: farms,
  });
});

const getFarmById = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOne({ _id: req.params.id, user: req.user._id });
  if (!farm) return next(new AppError('Farm not found.', 404));

  const fields = await Field.find({ farm: farm._id, user: req.user._id }).sort({ row: 1, col: 1 });
  res.status(200).json({ success: true, data: { farm, fields } });
});

const updateFarm = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!farm) return next(new AppError('Farm not found.', 404));
  res.status(200).json({ success: true, data: farm });
});

const deleteFarm = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!farm) return next(new AppError('Farm not found.', 404));
  await Field.deleteMany({ farm: farm._id, user: req.user._id });
  res.status(200).json({ success: true, message: 'Farm and its fields deleted.' });
});

const createField = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOne({ _id: req.body.farm, user: req.user._id });
  if (!farm) return next(new AppError('Parent farm not found or unauthorized.', 404));

  const field = await Field.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: field });
});

const getFields = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.farmId) filter.farm = req.query.farmId;

  const fields = await Field.find(filter).sort({ row: 1, col: 1, createdAt: 1 });
  res.status(200).json({ success: true, count: fields.length, data: fields });
});

const getFieldById = asyncHandler(async (req, res, next) => {
  const field = await Field.findOne({ _id: req.params.id, user: req.user._id });
  if (!field) return next(new AppError('Field/zone not found.', 404));
  res.status(200).json({ success: true, data: field });
});

const updateField = asyncHandler(async (req, res, next) => {
  const field = await Field.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!field) return next(new AppError('Field/zone not found.', 404));
  res.status(200).json({ success: true, data: field });
});

const deleteField = asyncHandler(async (req, res, next) => {
  const field = await Field.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!field) return next(new AppError('Field/zone not found.', 404));
  res.status(200).json({ success: true, message: 'Field deleted.' });
});

module.exports = {
  createFarm,
  getFarms,
  getFarmById,
  updateFarm,
  deleteFarm,
  createField,
  getFields,
  getFieldById,
  updateField,
  deleteField,
};
