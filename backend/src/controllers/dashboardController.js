const Crop = require('../models/Crop');
const Farm = require('../models/Farm');
const Field = require('../models/Field');
const Irrigation = require('../models/Irrigation');
const Notification = require('../models/Notification');
const Sensor = require('../models/Sensor');
const SensorReading = require('../models/SensorReading');
const WaterUsage = require('../models/WaterUsage');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [farms, fields, sensors, crops, latestReadings, latestDecisions, notifications, waterLogs] = await Promise.all([
    Farm.find({ user: userId }),
    Field.find({ user: userId }),
    Sensor.find({ user: userId }),
    Crop.find({ user: userId }).sort({ createdAt: -1 }),
    SensorReading.find({ user: userId }).sort({ recordedAt: -1 }).limit(12),
    Irrigation.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    WaterUsage.find({ user: userId }).sort({ recordedAt: -1 }).limit(50),
  ]);

  const totalAreaHa = farms.reduce((sum, f) => sum + (f.areaHa || 0), 0);
  const activeSensors = sensors.filter((s) => s.online).length;
  const latestReading = latestReadings[0] || null;

  const avgMoisture = latestReading
    ? latestReading.moisture
    : fields.length > 0
      ? Math.round(fields.reduce((s, f) => s + f.moisture, 0) / fields.length)
      : null;

  const temperature = latestReading ? latestReading.temperature : null;
  const humidity = latestReading ? latestReading.humidity : null;
  const cropHealthScore = crops.length > 0 ? crops[0].healthScore : null;

  const waterTodayL = waterLogs
    .filter((w) => new Date(w.recordedAt) >= startOfDay)
    .reduce((s, w) => s + w.litres, 0);
  const waterWeekL = waterLogs.reduce((s, w) => s + w.litres, 0);

  const activeIrrigation = latestDecisions.some((d) => d.commandStatus === 'ON_SIMULATED');
  const scheduledIrrigation = latestDecisions.some((d) => d.commandStatus === 'SCHEDULED');
  const irrigationStatus = activeIrrigation ? 'Running' : scheduledIrrigation ? 'Scheduled' : 'Idle';

  const trend = latestReadings
    .slice()
    .reverse()
    .map((r) => ({
      label: new Date(r.recordedAt).toISOString().slice(11, 16),
      moisture: r.moisture,
      temperature: r.temperature,
      humidity: r.humidity,
    }));

  res.status(200).json({
    success: true,
    data: {
      totalFarms: farms.length,
      totalFields: fields.length,
      totalAreaHa,
      activeSensors,
      totalSensors: sensors.length,
      avgMoisture,
      temperature,
      humidity,
      cropHealthScore,
      waterTodayL,
      waterWeekL,
      irrigationStatus,
      latestDecision: latestDecisions[0] || null,
      decisions: latestDecisions,
      sensors,
      recentNotifications: notifications,
      trend,
    },
  });
});

module.exports = { getDashboardSummary };
