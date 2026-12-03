const Farm = require('../models/Farm');
const Field = require('../models/Field');
const Sensor = require('../models/Sensor');
const SensorReading = require('../models/SensorReading');
const { deriveMoistureStatus } = require('../services/agronomyService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { buildDateFilter, getPagination } = require('../utils/pagination');

const registerSensor = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOne({ _id: req.body.farm, user: req.user._id });
  if (!farm) return next(new AppError('Farm not found or unauthorized.', 404));

  const sensor = await Sensor.create({
    ...req.body,
    user: req.user._id,
    lastSeenAt: new Date(),
  });
  res.status(201).json({ success: true, data: sensor });
});

const getSensors = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.farmId) filter.farm = req.query.farmId;
  if (req.query.category) filter.category = req.query.category;

  const sensors = await Sensor.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: sensors.length, data: sensors });
});

const getSensorById = asyncHandler(async (req, res, next) => {
  const sensor = await Sensor.findOne({ _id: req.params.id, user: req.user._id });
  if (!sensor) return next(new AppError('Sensor not found.', 404));
  res.status(200).json({ success: true, data: sensor });
});

const updateSensor = asyncHandler(async (req, res, next) => {
  const sensor = await Sensor.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { ...req.body, lastSeenAt: new Date() },
    { new: true, runValidators: true }
  );
  if (!sensor) return next(new AppError('Sensor not found.', 404));
  res.status(200).json({ success: true, data: sensor });
});

const deleteSensor = asyncHandler(async (req, res, next) => {
  const sensor = await Sensor.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!sensor) return next(new AppError('Sensor not found.', 404));
  res.status(200).json({ success: true, message: 'Sensor removed.' });
});

const createReading = asyncHandler(async (req, res, next) => {
  const sensor = await Sensor.findOne({ _id: req.body.sensor, user: req.user._id });
  if (!sensor) return next(new AppError('Sensor not found or unauthorized.', 404));

  const reading = await SensorReading.create({
    user: req.user._id,
    farm: sensor.farm,
    field: sensor.field,
    sensor: sensor._id,
    moisture: req.body.moisture,
    temperature: req.body.temperature,
    humidity: req.body.humidity,
    ph: req.body.ph,
    ec: req.body.ec,
    lightLux: req.body.lightLux,
    rainfallMm: req.body.rainfallMm,
    source: req.body.source || 'sensor',
    recordedAt: req.body.recordedAt ? new Date(req.body.recordedAt) : new Date(),
  });

  const status = deriveMoistureStatus(req.body.moisture, req.user.moistureMin, req.user.moistureMax);

  await Sensor.findByIdAndUpdate(sensor._id, {
    readingMoisture: req.body.moisture,
    readingLabel: `${req.body.moisture}% VWC · ${req.body.temperature} °C`,
    online: true,
    status,
    lastSeenAt: reading.recordedAt,
  });

  if (sensor.field) {
    await Field.findByIdAndUpdate(sensor.field, {
      moisture: req.body.moisture,
      temperature: req.body.temperature,
      ph: req.body.ph ?? undefined,
      ec: req.body.ec ?? undefined,
      status,
    });
  }

  res.status(201).json({ success: true, data: reading });
});

const getReadings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {
    user: req.user._id,
    ...buildDateFilter(req.query, 'recordedAt'),
  };
  if (req.query.sensorId) filter.sensor = req.query.sensorId;
  if (req.query.farmId) filter.farm = req.query.farmId;

  const [readings, total] = await Promise.all([
    SensorReading.find(filter)
      .populate('sensor', 'name zoneName category')
      .sort({ recordedAt: -1 })
      .skip(skip)
      .limit(limit),
    SensorReading.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: readings,
  });
});

const getLatestReadings = asyncHandler(async (req, res) => {
  const sensors = await Sensor.find({ user: req.user._id }).sort({ lastSeenAt: -1 });
  const latestReadings = await SensorReading.find({ user: req.user._id }).sort({ recordedAt: -1 }).limit(10);
  res.status(200).json({ success: true, data: { sensors, latestReadings } });
});

module.exports = {
  registerSensor,
  getSensors,
  getSensorById,
  updateSensor,
  deleteSensor,
  createReading,
  getReadings,
  getLatestReadings,
};
