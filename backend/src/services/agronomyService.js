/**
 * Transparent rule-based and simulation calculations for AgriSense-AI.
 * Note: These are deterministic software formulas/demo rules, NOT trained ML predictions.
 */

function deriveMoistureStatus(moisture, min = 45, max = 65) {
  if (moisture < 30) return 'critical';
  if (moisture < min) return 'warning';
  if (moisture <= max) return 'good';
  return 'info';
}

function evaluateIrrigationDecision({
  zone = 'Zone A3',
  moisture,
  temperature = 28,
  humidity = 70,
  moistureMin = 45,
  moistureMax = 65,
  cropStage = 'Flowering',
  sensorFresh = true,
}) {
  const reasons = [];
  const factors = [];
  let action = 'Hold';
  let durationMin = 0;
  let confidence = 88;

  if (!sensorFresh) {
    action = 'Delay';
    confidence = 70;
    reasons.push('Telemetry packet is older than expected; Edge safety guard postponed irrigation.');
    factors.push({
      label: 'Telemetry freshness',
      value: 'Delayed packet',
      impact: 'Safe fallback hold',
      weightPct: 50,
      status: 'warning',
    });
  } else if (moisture < moistureMin) {
    action = 'Irrigate';
    const deficit = moistureMin - moisture;
    durationMin = Math.min(45, Math.max(12, Math.round(12 + deficit * 0.9)));
    confidence = Math.min(95, Math.round(80 + deficit * 0.6));
    reasons.push(`Soil moisture (${moisture}%) is below the ${moistureMin}% lower comfort threshold.`);
    if (temperature >= 29) {
      reasons.push(`Warm ambient temperature (${temperature} °C) raises evapotranspiration loss.`);
    }
    reasons.push(`Crop stage (${cropStage}) benefits from steady root-zone hydration.`);
    factors.push(
      { label: 'Soil moisture deficit', value: `${moisture}% (target ${moistureMin}–${moistureMax}%)`, impact: 'Primary irrigation trigger', weightPct: 50, status: moisture < 30 ? 'critical' : 'warning' },
      { label: 'Thermal & ET load', value: `${temperature} °C · ${humidity}% RH`, impact: 'Determines pulse timing', weightPct: 28, status: temperature >= 30 ? 'warning' : 'good' },
      { label: 'Crop growth stage', value: cropStage, impact: 'Protects yield stability', weightPct: 22, status: 'info' }
    );
  } else if (moisture > moistureMax) {
    action = 'Delay';
    confidence = 91;
    reasons.push(`Soil moisture (${moisture}%) exceeds upper comfort bound (${moistureMax}%). Delaying avoids waterlogging.`);
    factors.push(
      { label: 'Moisture surplus', value: `${moisture}% (> ${moistureMax}%)`, impact: 'Prevents runoff & root hypoxia', weightPct: 70, status: 'info' },
      { label: 'Microclimate humidity', value: `${humidity}% RH`, impact: 'Low evaporative demand', weightPct: 30, status: 'good' }
    );
  } else {
    action = 'Hold';
    confidence = 90;
    reasons.push(`Soil moisture (${moisture}%) is inside the ${moistureMin}–${moistureMax}% comfort range.`);
    factors.push(
      { label: 'Moisture sufficiency', value: `${moisture}% VWC`, impact: 'No irrigation required', weightPct: 65, status: 'good' },
      { label: 'Ambient balance', value: `${temperature} °C · ${humidity}% RH`, impact: 'Stable root hydration', weightPct: 35, status: 'good' }
    );
  }

  const waterEstimateL = Math.round(durationMin * 10.5);

  return {
    zone,
    action,
    durationMin,
    waterEstimateL,
    confidence,
    moistureAtDecision: moisture,
    edgeLatencyMs: 18,
    isSimulated: true,
    reasons,
    factors,
  };
}

function runWhatIfSimulation({ moisture, temperature, humidity, durationMin }) {
  const gain = durationMin * 0.5;
  const loss = Math.max(0, temperature - 20) * 0.35 + Math.max(0, 70 - humidity) * 0.05;
  const clamp = (n) => Math.min(100, Math.max(0, Math.round(n)));

  const projectedMoisture = clamp(moisture + gain - loss);
  const withoutIrrigationMoisture = clamp(moisture - loss);
  const estimatedWaterL = Math.round(durationMin * 10);

  const verdict =
    projectedMoisture < 45 ? 'Under-irrigated' : projectedMoisture > 65 ? 'Over-irrigated' : 'Within comfort range';
  const status = projectedMoisture < 45 ? 'warning' : projectedMoisture > 65 ? 'info' : 'good';
  const recommendedAction =
    withoutIrrigationMoisture < 45 ? 'Irrigate' : withoutIrrigationMoisture <= 65 ? 'Hold' : 'Delay';
  const stressIndicator =
    projectedMoisture < 40
      ? 'High Stress Risk'
      : projectedMoisture < 45
        ? 'Mild Stress'
        : projectedMoisture > 72
          ? 'Waterlogging Risk'
          : 'Low Crop Stress';

  return {
    isSimulation: true,
    note: 'Frontend/backend rule-based calculation only; separate from actual sensor readings.',
    inputs: { moisture, temperature, humidity, durationMin },
    outcomes: {
      projectedMoisture,
      withoutIrrigationMoisture,
      estimatedWaterL,
      verdict,
      status,
      recommendedAction,
      stressIndicator,
    },
  };
}

const CROP_RULES = [
  {
    name: 'Tomato (Hybrid)',
    idealSoil: ['Loam', 'Sandy Loam', 'Red Soil'],
    phRange: [6.0, 6.8],
    moistureRange: [45, 70],
    tempRange: [20, 31],
    sunlightMin: 6,
    waterRequirement: 'Moderate-High (5.2 mm/day)',
    sunlightRequirement: '6-8 hrs direct sun',
    explanation: 'Thrives in well-drained loam with steady drip moisture during flowering.',
  },
  {
    name: 'Chilli Pepper',
    idealSoil: ['Sandy Loam', 'Loam', 'Red Soil'],
    phRange: [6.0, 7.0],
    moistureRange: [40, 65],
    tempRange: [22, 34],
    sunlightMin: 6,
    waterRequirement: 'Moderate (4.2 mm/day)',
    sunlightRequirement: '6+ hrs full sun',
    explanation: 'Handles warm afternoons well; avoid prolonged waterlogging around roots.',
  },
  {
    name: 'Okra (Bhindi)',
    idealSoil: ['Loam', 'Clay Loam', 'Sandy Loam'],
    phRange: [6.0, 7.5],
    moistureRange: [40, 70],
    tempRange: [24, 36],
    sunlightMin: 6,
    waterRequirement: 'Moderate (4.0 mm/day)',
    sunlightRequirement: '6-8 hrs full sun',
    explanation: 'Heat-tolerant warm-season crop suited to loamy soils.',
  },
  {
    name: 'Spinach (Palak)',
    idealSoil: ['Loam', 'Clay Loam'],
    phRange: [6.2, 7.2],
    moistureRange: [55, 80],
    tempRange: [14, 26],
    sunlightMin: 4,
    waterRequirement: 'Frequent light pulses',
    sunlightRequirement: '4-6 hrs sun / partial shade',
    explanation: 'Prefers cooler temperatures and consistent topsoil moisture.',
  },
  {
    name: 'Groundnut',
    idealSoil: ['Sandy Loam', 'Red Soil'],
    phRange: [5.8, 6.8],
    moistureRange: [35, 60],
    tempRange: [24, 34],
    sunlightMin: 6,
    waterRequirement: 'Low-Moderate (3.5 mm/day)',
    sunlightRequirement: '6-8 hrs full sun',
    explanation: 'Ideal for light sandy-loam or red soils without surface crusting.',
  },
];

function recommendCrops({ soilType, ph, moisture, temperature, humidity, sunlightHours }) {
  const recommendations = CROP_RULES.map((crop) => {
    let score = 40;
    if (crop.idealSoil.includes(soilType)) score += 20;
    if (ph >= crop.phRange[0] && ph <= crop.phRange[1]) score += 15;
    else if (Math.abs(ph - (crop.phRange[0] + crop.phRange[1]) / 2) <= 0.8) score += 7;
    if (moisture >= crop.moistureRange[0] && moisture <= crop.moistureRange[1]) score += 12;
    if (temperature >= crop.tempRange[0] && temperature <= crop.tempRange[1]) score += 8;
    if (sunlightHours >= crop.sunlightMin) score += 5;

    return {
      cropName: crop.name,
      suitabilityScore: Math.min(98, Math.max(32, score)),
      waterRequirement: crop.waterRequirement,
      sunlightRequirement: crop.sunlightRequirement,
      explanation: crop.explanation,
      idealRanges: { ph: crop.phRange, moisture: crop.moistureRange, temp: crop.tempRange },
    };
  }).sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  return {
    isRuleBasedDemo: true,
    disclaimer: 'Rule-based agronomic scoring using static reference ranges; not a trained ML yield prediction.',
    inputs: { soilType, ph, moisture, temperature, humidity, sunlightHours },
    recommendations,
  };
}

module.exports = {
  deriveMoistureStatus,
  evaluateIrrigationDecision,
  runWhatIfSimulation,
  recommendCrops,
};
