// DEMO DATA ONLY. Nothing here comes from real sensors, physical valves, or a real AI model.
import type {
  AppNotification,
  Crop,
  DashboardData,
  Decision,
  DiseaseScan,
  EdgeNode,
  EnvironmentPoint,
  FieldData,
  IrrigationPageData,
  IrrigationSchedule,
  Sensor,
  TrendPoint,
  UserSettings,
  WaterData,
  WaterPoint,
  Zone,
} from '../types'

const trendLabels = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now']
const makeZoneTrend = (moistures: number[], temps: number[]): TrendPoint[] =>
  trendLabels.map((label, i) => ({
    label,
    moisture: moistures[i],
    temperature: temps[i],
    humidity: [78, 80, 74, 68, 66, 71, 72][i],
  }))

export const defaultSettings: UserSettings = {
  farmerName: 'Karthik Rajan',
  role: 'Lead Grower (Demo Profile)',
  email: 'karthik.farm@agrisense-demo.org',
  farmName: 'North Plot Demo Farm',
  farmLocation: 'Coimbatore Region, Tamil Nadu',
  farmAreaHa: 2.4,
  primaryCrop: 'Tomato (Hybrid)',
  language: 'en',
  enable3D: true,
  moistureMin: 45,
  moistureMax: 65,
  notifications: {
    criticalMoisture: true,
    diseaseAlerts: true,
    edgeOffline: true,
    dailySummary: false,
  },
}

export const edgeNode: EdgeNode = {
  id: 'edge-gw-01',
  name: 'AgriEdge-GW01 (Simulated)',
  modelName: 'TinyML Irrigation Rules + Moisture Estimator (Demo)',
  inferenceLatencyMs: 18,
  offlineAutonomyHours: 72,
  syncStatus: 'Synced',
  lastSync: '2 min ago',
  status: 'good',
  localDecisionsToday: 8,
}

export const zones: Zone[] = [
  { id: 'z1', name: 'Zone A1', crop: 'Tomato', areaM2: 4000, moisture: 71, temperature: 27, ph: 6.5, ec: 1.1, waterUsedL: 420, status: 'good', sensorId: 's1', col: 0, row: 0, irrigating: false, trend: makeZoneTrend([68, 69, 70, 69, 70, 71, 71], [23, 22, 25, 28, 28, 27, 27]) },
  { id: 'z2', name: 'Zone A2', crop: 'Tomato', areaM2: 4000, moisture: 64, temperature: 28, ph: 6.4, ec: 1.2, waterUsedL: 380, status: 'good', sensorId: 's2', col: 1, row: 0, irrigating: false, trend: makeZoneTrend([66, 65, 65, 63, 62, 63, 64], [24, 23, 26, 29, 29, 28, 28]) },
  { id: 'z3', name: 'Zone A3', crop: 'Tomato', areaM2: 4000, moisture: 38, temperature: 30, ph: 6.7, ec: 1.4, waterUsedL: 310, status: 'critical', sensorId: 's3', col: 2, row: 0, irrigating: true, trend: makeZoneTrend([49, 47, 45, 42, 40, 39, 38], [24, 24, 27, 31, 32, 30, 30]) },
  { id: 'z4', name: 'Zone B1', crop: 'Chilli Pepper', areaM2: 4000, moisture: 74, temperature: 27, ph: 6.3, ec: 1.0, waterUsedL: 410, status: 'good', sensorId: 's4', col: 0, row: 1, irrigating: false, trend: makeZoneTrend([73, 73, 74, 72, 73, 74, 74], [23, 22, 25, 27, 28, 27, 27]) },
  { id: 'z5', name: 'Zone B2', crop: 'Chilli Pepper', areaM2: 4000, moisture: 69, temperature: 28, ph: 6.5, ec: 1.1, waterUsedL: 390, status: 'good', sensorId: 's5', col: 1, row: 1, irrigating: false, trend: makeZoneTrend([70, 69, 69, 68, 68, 69, 69], [23, 23, 26, 28, 29, 28, 28]) },
  { id: 'z6', name: 'Zone B3', crop: 'Okra', areaM2: 4000, moisture: 52, temperature: 29, ph: 6.6, ec: 1.2, waterUsedL: 340, status: 'warning', sensorId: 's6', col: 2, row: 1, irrigating: false, trend: makeZoneTrend([58, 57, 56, 54, 53, 52, 52], [24, 23, 27, 30, 30, 29, 29]) },
]

export const sensors: Sensor[] = [
  { id: 's1', name: 'Soil Probe A1', zoneName: 'Zone A1', type: 'Soil moisture & temp', category: 'soil', depthCm: 20, protocol: 'LoRaWAN', readingMoisture: 71, readingLabel: '71% VWC · 27 °C', battery: 91, signal: 94, status: 'good', lastSeen: '1 min ago' },
  { id: 's2', name: 'Soil Probe A2', zoneName: 'Zone A2', type: 'Soil moisture & pH', category: 'soil', depthCm: 20, protocol: 'LoRaWAN', readingMoisture: 64, readingLabel: '64% VWC · pH 6.4', battery: 82, signal: 88, status: 'good', lastSeen: '2 min ago' },
  { id: 's3', name: 'Soil Probe A3', zoneName: 'Zone A3', type: 'Soil moisture & EC', category: 'soil', depthCm: 20, protocol: 'LoRaWAN', readingMoisture: 38, readingLabel: '38% VWC · 1.4 dS/m', battery: 48, signal: 72, status: 'warning', lastSeen: '3 min ago' },
  { id: 's4', name: 'Canopy Temp Node', zoneName: 'Zone B1', type: 'Temperature sensor', category: 'temperature', protocol: 'Zigbee', readingMoisture: 74, readingLabel: '28.0 °C ambient', battery: 95, signal: 92, status: 'good', lastSeen: '1 min ago' },
  { id: 's5', name: 'Microclimate RH Node', zoneName: 'Zone B2', type: 'Humidity sensor', category: 'humidity', protocol: 'Zigbee', readingMoisture: 69, readingLabel: '72% RH · 2.1 kPa', battery: 79, signal: 85, status: 'good', lastSeen: '2 min ago' },
  { id: 's6', name: 'PAR Light Pyranometer', zoneName: 'Zone B3', type: 'Light sensor', category: 'light', protocol: 'LoRaWAN', readingMoisture: 52, readingLabel: '48,500 lux', battery: 22, signal: 46, status: 'critical', lastSeen: '28 min ago' },
  { id: 's7', name: 'Edge Crop Camera C1', zoneName: 'Zone A1', type: 'Crop camera', category: 'camera', protocol: 'Wi-Fi / Edge', readingMoisture: 71, readingLabel: '1080p · Ready', battery: 100, signal: 96, status: 'good', lastSeen: '1 min ago' },
  { id: 's8', name: 'Valve Controller V1', zoneName: 'Main Manifold', type: 'Irrigation controller', category: 'controller', protocol: 'LoRaWAN', readingMoisture: 68, readingLabel: 'Demo Standby', battery: 89, signal: 91, status: 'good', lastSeen: '1 min ago' },
]

export const decisions: Decision[] = [
  {
    id: 'd1', time: 'Today, 06:30', zone: 'Zone A3', action: 'Irrigate', durationMin: 22, waterEstimateL: 240, confidence: 89, moisture: 38, edgeLatencyMs: 18,
    reasons: [
      'Zone A3 soil moisture (38%) dropped below the 45% lower threshold.',
      'Afternoon temperature is projected near 30 °C, raising evapotranspiration demand.',
      'Tomatoes are in flowering stage where moisture consistency protects fruit set.',
      'No rainfall detected in local 24-hour forecast.',
    ],
    factors: [
      { label: 'Soil moisture deficit', value: '38% (target 45–65%)', impact: 'Primary irrigation trigger', weightPct: 46, status: 'critical' },
      { label: 'Flowering stage priority', value: 'Day 52 / 110', impact: 'Increases stress sensitivity weight', weightPct: 24, status: 'info' },
      { label: 'Thermal & ET loss', value: '30 °C · 0 mm rain', impact: 'Schedules early drip cycle', weightPct: 20, status: 'warning' },
      { label: 'Edge probe freshness', value: '3 min ago · 72% signal', impact: 'Sufficient telemetry certainty', weightPct: 10, status: 'good' },
    ],
  },
  {
    id: 'd2', time: 'Yesterday, 18:00', zone: 'Zone A2', action: 'Hold', durationMin: 0, waterEstimateL: 0, confidence: 93, moisture: 64, edgeLatencyMs: 15,
    reasons: [
      'Soil moisture (64%) is squarely inside the comfort range.',
      'Evening humidity rose to 72%, lowering evaporation.',
    ],
    factors: [
      { label: 'Moisture sufficiency', value: '64% VWC', impact: 'Watering unnecessary', weightPct: 60, status: 'good' },
      { label: 'Cool evening microclimate', value: '72% RH · 27 °C', impact: 'Minimal overnight loss', weightPct: 28, status: 'good' },
      { label: 'Sensor integrity', value: '2 min ago', impact: 'High-confidence hold', weightPct: 12, status: 'good' },
    ],
  },
  {
    id: 'd3', time: 'Yesterday, 06:30', zone: 'Zone B3', action: 'Irrigate', durationMin: 16, waterEstimateL: 175, confidence: 84, moisture: 44, edgeLatencyMs: 19,
    reasons: [
      'Moisture approached the 45% floor prior to daytime warming.',
      'Short morning pulse recommended to minimize evaporation.',
    ],
    factors: [
      { label: 'Lower boundary proximity', value: '44% VWC', impact: 'Triggers short corrective pulse', weightPct: 52, status: 'warning' },
      { label: 'Solar radiation load', value: 'High midday lux', impact: 'Prefers morning cycle', weightPct: 30, status: 'warning' },
      { label: 'Okra root depth profile', value: '20 cm probe', impact: 'Moderate drip volume', weightPct: 18, status: 'good' },
    ],
  },
  {
    id: 'd4', time: '30 Nov, 06:30', zone: 'Zone B1', action: 'Delay', durationMin: 0, waterEstimateL: 0, confidence: 71, moisture: 58, edgeLatencyMs: 21,
    reasons: [
      'Incoming packet jitter triggered Edge AI safety delay.',
      'Current moisture buffer (58%) safely sustains the crop while waiting.',
    ],
    factors: [
      { label: 'Telemetry packet delay', value: 'Signal variance', impact: 'Safety fallback delay', weightPct: 45, status: 'warning' },
      { label: 'Moisture reserve', value: '58% VWC', impact: 'Zero immediate wilting risk', weightPct: 40, status: 'good' },
      { label: 'Edge autonomy guard', value: 'Local rule hold', impact: 'Prevents blind actuation', weightPct: 15, status: 'info' },
    ],
  },
]

export const initialSchedules: IrrigationSchedule[] = [
  { id: 'sch-1', zone: 'Zone A3', time: '06:30', durationMin: 22, days: 'Daily (Auto Edge AI)', active: true },
  { id: 'sch-2', zone: 'Zone B3', time: '06:55', durationMin: 16, days: 'Mon · Wed · Fri', active: true },
  { id: 'sch-3', zone: 'Zone A1', time: '18:15', durationMin: 12, days: 'Tue · Sat', active: false },
]

const trend: TrendPoint[] = makeZoneTrend([64, 65, 66, 65, 66, 67, 68], [23, 22, 25, 29, 30, 28, 28])

const daily: WaterPoint[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
  day,
  used: [1580, 1460, 1690, 1420, 1510, 1380, 1620][i],
  baseline: [2150, 2100, 2250, 2050, 2150, 1980, 2200][i],
}))

export const dashboardData: DashboardData = {
  fieldName: 'North Plot Demo Farm',
  areaHa: 2.4,
  cropName: 'Tomato · Chilli · Okra',
  avgMoisture: 68,
  temperature: 28,
  humidity: 72,
  cropHealthScore: 92,
  waterTodayL: 1620,
  waterWeekL: 10660,
  irrigationStatus: 'Scheduled',
  edgeNode,
  latestDecision: decisions[0],
  trend,
  water: daily,
  decisions,
  sensors,
}

export const fieldData: FieldData = { name: 'North Plot Demo Farm', zones, sensors }

export const cropData: Crop = {
  name: 'Tomato',
  variety: 'Arka Rakshak (Demo Hybrid)',
  stage: 'Flowering & Early Fruit Set',
  dayOfCycle: 52,
  cycleDays: 110,
  targetMoistureMin: 45,
  targetMoistureMax: 65,
  healthScore: 92,
  healthLabel: 'Strong canopy vigor · localized drying in Zone A3',
  leafCondition: 'Deep green chlorophyll tone, minimal curling',
  suitabilityScore: 94,
  soil: [
    { label: 'Soil Moisture', value: '68%', range: '45–75%', status: 'good', explanation: 'Overall field moisture supports healthy root nutrient uptake.' },
    { label: 'Soil Temperature', value: '25.4 °C', range: '20–28 °C', status: 'good', explanation: 'Optimal root-zone warmth for active microbial nitrification.' },
    { label: 'Soil pH', value: '6.5', range: '6.0–6.8', status: 'good', explanation: 'Balanced slightly acidic pH maximizes phosphorus availability.' },
    { label: 'Electrical Conductivity (EC)', value: '1.15 dS/m', range: '0.8–1.8 dS/m', status: 'good', explanation: 'Healthy dissolved nutrient concentration without salinity stress.' },
  ],
  environment: [
    { label: 'Air Temperature', value: '28 °C', range: '20–32 °C', status: 'good', explanation: 'Well within optimal pollen viability temperature window.' },
    { label: 'Relative Humidity', value: '72%', range: '55–75%', status: 'good', explanation: 'Moderate humidity reduces transpiration spikes.' },
    { label: 'PAR Light Intensity', value: '48,500 lux', range: '35k–65k lux', status: 'good', explanation: 'Strong photosynthetic active radiation across canopy.' },
    { label: 'Evapotranspiration (ET₀)', value: '4.8 mm/day', range: '3.5–6.0 mm/day', status: 'info', explanation: 'Moderate daily moisture demand balanced by morning drip pulse.' },
  ],
  soilHistory: [
    { day: 'Mon', moisture: 64, temp: 25, ph: 6.5, ec: 1.1 },
    { day: 'Tue', moisture: 62, temp: 25.5, ph: 6.5, ec: 1.12 },
    { day: 'Wed', moisture: 67, temp: 24.8, ph: 6.4, ec: 1.15 },
    { day: 'Thu', moisture: 65, temp: 25.2, ph: 6.5, ec: 1.14 },
    { day: 'Fri', moisture: 63, temp: 26.0, ph: 6.6, ec: 1.18 },
    { day: 'Sat', moisture: 66, temp: 25.1, ph: 6.5, ec: 1.13 },
    { day: 'Sun', moisture: 68, temp: 25.4, ph: 6.5, ec: 1.15 },
  ],
  timeline: [
    { stage: 'Germination & Establishment', days: 'Days 1–20', status: 'completed', note: 'Root structure anchored; uniform emergence achieved.' },
    { stage: 'Vegetative Canopy Growth', days: 'Days 21–42', status: 'completed', note: 'Strong stem thickness and leaf area index recorded.' },
    { stage: 'Flowering & Fruit Set', days: 'Days 43–70', status: 'current', note: 'Water-sensitive phase; Edge AI prioritizes steady moisture.' },
    { stage: 'Fruit Ripening & Harvest', days: 'Days 71–110', status: 'upcoming', note: 'Gradual irrigation taper planned to boost sugar brix.' },
  ],
  waterRequirementMmPerDay: 5.2,
  waterReceivedMmToday: 4.4,
  zoneStress: [
    { zone: 'Zone A3', moisture: 38, stressLevel: 'Moisture deficit · active drip demo', status: 'critical' },
    { zone: 'Zone B3', moisture: 52, stressLevel: 'Moderate drying · monitor', status: 'warning' },
    { zone: 'Zone A2', moisture: 64, stressLevel: 'Optimal range', status: 'good' },
    { zone: 'Zones A1, B1, B2', moisture: 71, stressLevel: 'Peak canopy hydration', status: 'good' },
  ],
  insights: [
    { title: 'Flowering stage protection', text: 'Keep Zone A3 moisture above 45% to prevent blossom drop.', status: 'info' },
    { title: 'Zone A3 drying fastest', text: 'Higher sandy-loam drainage in row A3 requires shorter, more frequent pulses.', status: 'critical' },
    { title: 'Favorable morning window', text: '72% RH and 28 °C keep midday evaporative loss below baseline.', status: 'good' },
  ],
}

export const environmentSeries: EnvironmentPoint[] = [
  { time: '06:00', temp: 22, humidity: 82, lightLux: 12000, rainfallMm: 0 },
  { time: '09:00', temp: 25, humidity: 76, lightLux: 36000, rainfallMm: 0 },
  { time: '12:00', temp: 29, humidity: 66, lightLux: 58000, rainfallMm: 0 },
  { time: '15:00', temp: 30, humidity: 62, lightLux: 51000, rainfallMm: 0.4 },
  { time: '18:00', temp: 27, humidity: 73, lightLux: 14000, rainfallMm: 0.8 },
  { time: '21:00', temp: 24, humidity: 79, lightLux: 0, rainfallMm: 0 },
]

export const initialDiseaseScans: DiseaseScan[] = [
  {
    id: 'scan-1',
    timestamp: 'Today, 08:15',
    imageName: 'tomato-early-blight-sample.svg',
    imageUrl: '',
    cropName: 'Tomato (Demo Sample)',
    disease: 'Early Blight (Alternaria solani — Simulated)',
    confidence: 91,
    severity: 'Moderate',
    status: 'warning',
    symptoms: [
      'Concentric dark brown rings ("target spots") on older lower leaves.',
      'Subtle yellow halo surrounding leaf lesions.',
    ],
    recommendations: [
      'Prune heavily affected lower foliage to improve air circulation.',
      'Avoid overhead wetting; keep drip irrigation targeted to root zone.',
      'Consult local agronomist before applying copper/biological fungicide.',
    ],
  },
  {
    id: 'scan-2',
    timestamp: 'Yesterday, 16:40',
    imageName: 'tomato-healthy-leaf-sample.svg',
    imageUrl: '',
    cropName: 'Tomato (Demo Sample)',
    disease: 'Healthy Foliage — No Stress Detected (Simulated)',
    confidence: 96,
    severity: 'Low',
    status: 'good',
    symptoms: ['Uniform chlorophyll coloration across leaf lamina.', 'No necrotic spots or fungal spores visible.'],
    recommendations: ['Maintain current drip schedule and weekly scouting.'],
  },
]

export const initialNotifications: AppNotification[] = [
  { id: 'n1', title: 'Zone A3 Moisture Below Threshold', message: 'Soil Probe A3 reported 38% VWC (target 45–65%). Edge AI recommended a 22-minute cycle.', time: '12 min ago', category: 'alert', status: 'critical', read: false },
  { id: 'n2', title: 'PAR Light Sensor Battery Low', message: 'Light Pyranometer in Zone B3 is at 22% battery and last synced 28 min ago.', time: '28 min ago', category: 'edge', status: 'warning', read: false },
  { id: 'n3', title: 'Edge AI Local Inference Complete', message: 'AgriEdge-GW01 completed 8 local evaluations in 18 ms average latency.', time: '1 hour ago', category: 'irrigation', status: 'good', read: true },
  { id: 'n4', title: 'Flowering Stage Advisory', message: 'Tomato crop reached Day 52. Maintain steady root moisture to protect fruit set.', time: '3 hours ago', category: 'crop', status: 'info', read: true },
]

export const irrigationPageData: IrrigationPageData = {
  decisions,
  edgeNode,
  healthySensors: sensors.filter((s) => s.status === 'good').length,
  totalSensors: sensors.length,
  waterRequirementMmPerDay: cropData.waterRequirementMmPerDay,
  waterReceivedMmToday: cropData.waterReceivedMmToday,
  schedules: initialSchedules,
}

export const waterData: WaterData = {
  daily,
  savedPercent: 24,
  savedLitres: 3220,
  efficiencyScore: 91,
  byZone: zones.map((z) => ({ zone: z.name, litres: z.waterUsedL })),
  history: [
    { id: 'h1', date: 'Today, 06:30', zone: 'Zone A3', durationMin: 22, litres: 240, mode: 'Auto (Edge AI)' },
    { id: 'h2', date: 'Yesterday, 06:30', zone: 'Zone B3', durationMin: 16, litres: 175, mode: 'Auto (Edge AI)' },
    { id: 'h3', date: '30 Nov, 06:30', zone: 'Zone A2', durationMin: 20, litres: 210, mode: 'Auto (Edge AI)' },
    { id: 'h4', date: '29 Nov, 17:45', zone: 'Zone A1', durationMin: 15, litres: 165, mode: 'Manual Demo' },
  ],
}
