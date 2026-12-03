const Farm = require('../models/Farm');
const WaterUsage = require('../models/WaterUsage');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { buildDateFilter, getPagination } = require('../utils/pagination');

const logWaterUsage = asyncHandler(async (req, res, next) => {
  const farm = await Farm.findOne({ _id: req.body.farm, user: req.user._id });
  if (!farm) return next(new AppError('Farm not found or unauthorized.', 404));

  const litres = Number(req.body.litres);
  const baselineLitres = req.body.baselineLitres !== undefined ? Number(req.body.baselineLitres) : Math.round(litres * 1.25);

  const entry = await WaterUsage.create({
    user: req.user._id,
    farm: farm._id,
    field: req.body.field || null,
    zone: req.body.zone,
    litres,
    baselineLitres,
    durationMin: req.body.durationMin || 0,
    mode: req.body.mode || 'Auto (Edge AI)',
    recordedAt: req.body.recordedAt ? new Date(req.body.recordedAt) : new Date(),
  });

  res.status(201).json({ success: true, data: entry });
});

const getWaterIntelligence = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {
    user: req.user._id,
    ...buildDateFilter(req.query, 'recordedAt'),
  };
  if (req.query.farmId) filter.farm = req.query.farmId;

  const [history, total, allRows] = await Promise.all([
    WaterUsage.find(filter).sort({ recordedAt: -1 }).skip(skip).limit(limit),
    WaterUsage.countDocuments(filter),
    WaterUsage.find(filter).sort({ recordedAt: 1 }),
  ]);

  let usedTotal = 0;
  let baselineTotal = 0;
  const byZoneMap = new Map();
  const dailyMap = new Map();

  for (const row of allRows) {
    usedTotal += row.litres;
    baselineTotal += row.baselineLitres || Math.round(row.litres * 1.25);
    byZoneMap.set(row.zone, (byZoneMap.get(row.zone) || 0) + row.litres);

    const dayKey = new Date(row.recordedAt).toISOString().slice(0, 10);
    const prev = dailyMap.get(dayKey) || { day: dayKey, used: 0, baseline: 0 };
    prev.used += row.litres;
    prev.baseline += row.baselineLitres || Math.round(row.litres * 1.25);
    dailyMap.set(dayKey, prev);
  }

  const savedLitres = Math.max(0, baselineTotal - usedTotal);
  const savedPercent = baselineTotal > 0 ? Math.round((savedLitres / baselineTotal) * 100) : 0;
  const efficiencyScore = baselineTotal > 0 ? Math.min(99, Math.max(60, 75 + savedPercent)) : 0;

  res.status(200).json({
    success: true,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: {
      daily: Array.from(dailyMap.values()),
      byZone: Array.from(byZoneMap.entries()).map(([zone, litres]) => ({ zone, litres })),
      history,
      totalUsedLitres: usedTotal,
      savedLitres,
      savedPercent,
      efficiencyScore,
      insights: [
        'Early morning drip windows minimize evaporative losses.',
        'Zone-level scheduling avoids uniform over-irrigation across moist plots.',
      ],
    },
  });
});

module.exports = { logWaterUsage, getWaterIntelligence };
