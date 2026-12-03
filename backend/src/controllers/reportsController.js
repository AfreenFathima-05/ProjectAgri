const Crop = require('../models/Crop');
const Farm = require('../models/Farm');
const Irrigation = require('../models/Irrigation');
const SensorReading = require('../models/SensorReading');
const WaterUsage = require('../models/WaterUsage');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { toCsv } = require('../utils/csv');
const { buildDateFilter, getPagination } = require('../utils/pagination');

const getSummaryReport = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [farmsCount, cropsCount, readingsCount, irrigationsCount, waterAgg] = await Promise.all([
    Farm.countDocuments({ user: userId }),
    Crop.countDocuments({ user: userId }),
    SensorReading.countDocuments({ user: userId }),
    Irrigation.countDocuments({ user: userId }),
    WaterUsage.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, totalLitres: { $sum: '$litres' }, totalBaseline: { $sum: '$baselineLitres' } } },
    ]),
  ]);

  const totalWaterUsedL = waterAgg[0]?.totalLitres || 0;
  const totalBaselineL = waterAgg[0]?.totalBaseline || 0;

  res.status(200).json({
    success: true,
    data: {
      farmsCount,
      cropsCount,
      readingsCount,
      irrigationsCount,
      totalWaterUsedL,
      estimatedWaterSavedL: Math.max(0, totalBaselineL - totalWaterUsedL),
    },
  });
});

const getSoilReport = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id, ...buildDateFilter(req.query, 'recordedAt') };
  const [rows, total] = await Promise.all([
    SensorReading.find(filter).sort({ recordedAt: -1 }).skip(skip).limit(limit),
    SensorReading.countDocuments(filter),
  ]);
  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: rows,
  });
});

const getIrrigationReport = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id, ...buildDateFilter(req.query, 'createdAt') };
  const [rows, total] = await Promise.all([
    Irrigation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Irrigation.countDocuments(filter),
  ]);
  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: rows,
  });
});

const getWaterReport = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id, ...buildDateFilter(req.query, 'recordedAt') };
  const [rows, total] = await Promise.all([
    WaterUsage.find(filter).sort({ recordedAt: -1 }).skip(skip).limit(limit),
    WaterUsage.countDocuments(filter),
  ]);
  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: rows,
  });
});

const exportCsvReport = asyncHandler(async (req, res, next) => {
  const type = (req.query.type || 'soil').toLowerCase();
  let rows = [];
  let columns = [];

  if (type === 'soil') {
    const filter = { user: req.user._id, ...buildDateFilter(req.query, 'recordedAt') };
    const readings = await SensorReading.find(filter).sort({ recordedAt: -1 }).limit(500);
    columns = ['recordedAt', 'moisture', 'temperature', 'humidity', 'ph', 'ec', 'source'];
    rows = readings.map((r) => ({
      recordedAt: r.recordedAt.toISOString(),
      moisture: r.moisture,
      temperature: r.temperature,
      humidity: r.humidity,
      ph: r.ph,
      ec: r.ec,
      source: r.source,
    }));
  } else if (type === 'irrigation') {
    const filter = { user: req.user._id, ...buildDateFilter(req.query, 'createdAt') };
    const items = await Irrigation.find(filter).sort({ createdAt: -1 }).limit(500);
    columns = ['createdAt', 'zone', 'action', 'mode', 'commandStatus', 'durationMin', 'waterEstimateL', 'moistureAtDecision'];
    rows = items.map((i) => ({
      createdAt: i.createdAt.toISOString(),
      zone: i.zone,
      action: i.action,
      mode: i.mode,
      commandStatus: i.commandStatus,
      durationMin: i.durationMin,
      waterEstimateL: i.waterEstimateL,
      moistureAtDecision: i.moistureAtDecision,
    }));
  } else if (type === 'water') {
    const filter = { user: req.user._id, ...buildDateFilter(req.query, 'recordedAt') };
    const items = await WaterUsage.find(filter).sort({ recordedAt: -1 }).limit(500);
    columns = ['recordedAt', 'zone', 'litres', 'baselineLitres', 'durationMin', 'mode'];
    rows = items.map((w) => ({
      recordedAt: w.recordedAt.toISOString(),
      zone: w.zone,
      litres: w.litres,
      baselineLitres: w.baselineLitres,
      durationMin: w.durationMin,
      mode: w.mode,
    }));
  } else {
    return next(new AppError('Invalid report type. Use soil, irrigation, or water.', 400));
  }

  const csv = toCsv(rows, columns);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="agrisense-${type}-report.csv"`);
  res.status(200).send(csv);
});

module.exports = {
  getSummaryReport,
  getSoilReport,
  getIrrigationReport,
  getWaterReport,
  exportCsvReport,
};
