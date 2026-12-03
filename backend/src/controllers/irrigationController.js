const Farm = require('../models/Farm');
const Field = require('../models/Field');
const Irrigation = require('../models/Irrigation');
const Sensor = require('../models/Sensor');
const WaterUsage = require('../models/WaterUsage');
const { evaluateIrrigationDecision } = require('../services/agronomyService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');

const evaluateAndCreateDecision = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOne({ _id: req.body.farm, user: req.user._id });
  if (!farm) return next(new AppError('Farm not found or unauthorized.', 404));

  const decisionData = evaluateIrrigationDecision({
    zone: req.body.zone,
    moisture: Number(req.body.moisture),
    temperature: req.body.temperature !== undefined ? Number(req.body.temperature) : 28,
    humidity: req.body.humidity !== undefined ? Number(req.body.humidity) : 70,
    moistureMin: req.user.moistureMin,
    moistureMax: req.user.moistureMax,
    cropStage: req.body.cropStage || 'Flowering',
  });

  const record = await Irrigation.create({
    user: req.user._id,
    farm: farm._id,
    field: req.body.field || null,
    ...decisionData,
    mode: req.body.mode || 'auto',
    commandStatus: 'OFF', // Safe default-off state
    isSimulated: true,
  });

  res.status(201).json({
    success: true,
    note: 'Software decision simulation only. Physical valves are not controlled.',
    data: record,
  });
});

const getIrrigationDecisions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { user: req.user._id };
  if (req.query.farmId) filter.farm = req.query.farmId;

  const [decisions, total, sensors] = await Promise.all([
    Irrigation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Irrigation.countDocuments(filter),
    Sensor.find({ user: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    meta: {
      healthySensors: sensors.filter((s) => s.status === 'good').length,
      totalSensors: sensors.length,
    },
    data: decisions,
  });
});

const sendSimulatedCommand = asyncHandler(async (req, res, next) => {
  const irrigation = await Irrigation.findOne({ _id: req.params.id, user: req.user._id });
  if (!irrigation) return next(new AppError('Irrigation record not found.', 404));

  const { command, manualOverride = true, durationMin } = req.body;
  irrigation.commandStatus = command;
  irrigation.manualOverride = Boolean(manualOverride);
  irrigation.mode = manualOverride ? 'manual' : irrigation.mode;
  irrigation.isSimulated = true;
  if (durationMin !== undefined) {
    irrigation.durationMin = durationMin;
    irrigation.waterEstimateL = Math.round(durationMin * 10.5);
  }
  await irrigation.save();

  if (irrigation.field) {
    await Field.findByIdAndUpdate(irrigation.field, {
      irrigating: command === 'ON_SIMULATED',
    });
  }

  if (command === 'ON_SIMULATED' && irrigation.durationMin > 0) {
    await WaterUsage.create({
      user: req.user._id,
      farm: irrigation.farm,
      field: irrigation.field,
      irrigation: irrigation._id,
      zone: irrigation.zone,
      litres: irrigation.waterEstimateL,
      baselineLitres: Math.round(irrigation.waterEstimateL * 1.28),
      durationMin: irrigation.durationMin,
      mode: manualOverride ? 'Manual Demo' : 'Auto (Edge AI)',
    });
  }

  res.status(200).json({
    success: true,
    message: `Simulated valve command '${command}' recorded. No physical hardware was actuated.`,
    data: irrigation,
  });
});

const updateSchedule = asyncHandler(async (req, res, next) => {
  const irrigation = await Irrigation.findOne({ _id: req.params.id, user: req.user._id });
  if (!irrigation) return next(new AppError('Irrigation record not found.', 404));

  irrigation.schedule = {
    time: req.body.time || irrigation.schedule.time,
    days: req.body.days || irrigation.schedule.days,
    active: req.body.active !== undefined ? Boolean(req.body.active) : irrigation.schedule.active,
  };
  if (irrigation.schedule.active && irrigation.commandStatus === 'OFF') {
    irrigation.commandStatus = 'SCHEDULED';
  }
  await irrigation.save();

  res.status(200).json({ success: true, data: irrigation });
});

module.exports = {
  evaluateAndCreateDecision,
  getIrrigationDecisions,
  sendSimulatedCommand,
  updateSchedule,
};
