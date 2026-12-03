const path = require('path');
const fs = require('fs');
const DiseaseScan = require('../models/DiseaseScan');
const { analyzeLeafImage } = require('../services/diseaseAiService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');

const uploadAndScan = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a leaf image file under field name "image".', 400));
  }

  const cropName = req.body.cropName || 'Tomato';
  const analysis = await analyzeLeafImage({
    filePath: req.file.path,
    originalName: req.file.originalname,
    cropName,
  });

  const scan = await DiseaseScan.create({
    user: req.user._id,
    farm: req.body.farm || null,
    field: req.body.field || null,
    imageName: req.file.originalname,
    imagePath: req.file.filename,
    imageUrl: `/api/disease/${req.file.filename}/image`,
    mimeType: req.file.mimetype,
    fileSizeBytes: req.file.size,
    cropName: analysis.cropName,
    disease: analysis.disease,
    confidence: analysis.confidence,
    isDemoResult: analysis.isDemoResult,
    modelConfigured: analysis.modelConfigured,
    severity: analysis.severity,
    status: analysis.status,
    symptoms: analysis.symptoms,
    recommendations: analysis.recommendations,
  });

  // Update imageUrl with actual scan id for authorized retrieval
  scan.imageUrl = `/api/disease/${scan._id}/image`;
  await scan.save();

  res.status(201).json({
    success: true,
    message: analysis.modelConfigured
      ? 'Leaf image analyzed.'
      : 'Image stored. External Python AI model not configured; returning clearly labelled demo screening response.',
    data: scan,
  });
});

const getScanHistory = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id };

  const [scans, total] = await Promise.all([
    DiseaseScan.find(filter).sort({ scannedAt: -1 }).skip(skip).limit(limit),
    DiseaseScan.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: scans,
  });
});

const getScanImage = asyncHandler(async (req, res, next) => {
  const scan = await DiseaseScan.findOne({ _id: req.params.id, user: req.user._id });
  if (!scan) return next(new AppError('Scan record not found.', 404));

  const absPath = path.join(__dirname, '..', '..', 'uploads', path.basename(scan.imagePath));
  if (!fs.existsSync(absPath)) {
    return next(new AppError('Stored image file was not found on disk.', 404));
  }

  res.sendFile(absPath);
});

const deleteScan = asyncHandler(async (req, res, next) => {
  const scan = await DiseaseScan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!scan) return next(new AppError('Scan record not found.', 404));

  const absPath = path.join(__dirname, '..', '..', 'uploads', path.basename(scan.imagePath));
  if (fs.existsSync(absPath)) {
    fs.unlinkSync(absPath);
  }

  res.status(200).json({ success: true, message: 'Scan record deleted.' });
});

module.exports = { uploadAndScan, getScanHistory, getScanImage, deleteScan };
