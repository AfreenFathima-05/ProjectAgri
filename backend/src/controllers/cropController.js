const Crop = require('../models/Crop');
const Farm = require('../models/Farm');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const createCrop = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOne({ _id: req.body.farm, user: req.user._id });
  if (!farm) return next(new AppError('Farm not found or unauthorized.', 404));

  const crop = await Crop.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: crop });
});

const getCrops = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.farmId) filter.farm = req.query.farmId;
  const crops = await Crop.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: crops.length, data: crops });
});

const getCropById = asyncHandler(async (req, res, next) => {
  const crop = await Crop.findOne({ _id: req.params.id, user: req.user._id });
  if (!crop) return next(new AppError('Crop record not found.', 404));
  res.status(200).json({ success: true, data: crop });
});

const updateCrop = asyncHandler(async (req, res, next) => {
  const crop = await Crop.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!crop) return next(new AppError('Crop record not found.', 404));
  res.status(200).json({ success: true, data: crop });
});

const deleteCrop = asyncHandler(async (req, res, next) => {
  const crop = await Crop.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!crop) return next(new AppError('Crop record not found.', 404));
  res.status(200).json({ success: true, message: 'Crop record deleted.' });
});

module.exports = { createCrop, getCrops, getCropById, updateCrop, deleteCrop };
