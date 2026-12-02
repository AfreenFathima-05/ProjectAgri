// DEMO DATA ONLY. Nothing here comes from real sensors or a real AI model.
import type { Crop, DashboardData, Decision, FieldData, Sensor, WaterData, WaterPoint, Zone } from '../types'

export const zones: Zone[] = [
  { id: 'z1', name: 'Zone A1', crop: 'Tomato', areaM2: 420, moisture: 48, temperature: 29, waterUsedL: 310, status: 'good', sensorId: 's1', col: 0, row: 0 },
  { id: 'z2', name: 'Zone A2', crop: 'Tomato', areaM2: 420, moisture: 36, temperature: 30, waterUsedL: 280, status: 'warning', sensorId: 's2', col: 1, row: 0 },
  { id: 'z3', name: 'Zone A3', crop: 'Tomato', areaM2: 420, moisture: 27, temperature: 31, waterUsedL: 240, status: 'critical', sensorId: 's3', col: 2, row: 0 },
  { id: 'z4', name: 'Zone B1', crop: 'Tomato', areaM2: 420, moisture: 55, temperature: 28, waterUsedL: 330, status: 'good', sensorId: 's4', col: 0, row: 1 },
  { id: 'z5', name: 'Zone B2', crop: 'Tomato', areaM2: 420, moisture: 52, temperature: 29, waterUsedL: 300, status: 'good', sensorId: 's5', col: 1, row: 1 },
  { id: 'z6', name: 'Zone B3', crop: 'Tomato', areaM2: 420, moisture: 41, temperature: 30, waterUsedL: 270, status: 'warning', sensorId: 's6', col: 2, row: 1 },
]

export const sensors: Sensor[] = [
  { id: 's1', name: 'Soil probe A1', type: 'Soil moisture', battery: 88, signal: 92, status: 'good', lastSeen: '2 min ago' },
  { id: 's2', name: 'Soil probe A2', type: 'Soil moisture', battery: 74, signal: 85, status: 'good', lastSeen: '2 min ago' },
  { id: 's3', name: 'Soil probe A3', type: 'Soil moisture', battery: 41, signal: 63, status: 'warning', lastSeen: '6 min ago' },
  { id: 's4', name: 'Soil probe B1', type: 'Soil moisture', battery: 93, signal: 90, status: 'good', lastSeen: '1 min ago' },
  { id: 's5', name: 'Soil probe B2', type: 'Soil moisture', battery: 67, signal: 78, status: 'good', lastSeen: '3 min ago' },
  { id: 's6', name: 'Soil probe B3', type: 'Soil moisture', battery: 12, signal: 40, status: 'critical', lastSeen: '38 min ago' },
]

export const decisions: Decision[] = [
  { id: 'd1', time: 'Today, 06:30', zone: 'Zone A3', action: 'Irrigate', durationMin: 25, confidence: 86, moisture: 27,
    reasons: ['Soil moisture (27%) is below the crop comfort range of 45–65%.', 'Daytime temperature is forecast to stay above 30 °C, increasing water loss.', 'Tomato is in the flowering stage, when water stress reduces fruit set.', 'No rainfall is expected in the next 24 hours.'] },
  { id: 'd2', time: 'Yesterday, 18:00', zone: 'Zone A2', action: 'Hold', durationMin: 0, confidence: 91, moisture: 52,
    reasons: ['Soil moisture was inside the comfort range.', 'Evening temperature was falling, so evaporation was low.'] },
  { id: 'd3', time: 'Yesterday, 06:30', zone: 'Zone B3', action: 'Irrigate', durationMin: 18, confidence: 82, moisture: 40,
    reasons: ['Moisture was close to the lower limit.', 'Warm, dry conditions were expected.'] },
  { id: 'd4', time: '30 Nov, 06:30', zone: 'Zone B1', action: 'Delay', durationMin: 0, confidence: 67, moisture: 47,
    reasons: ['Sensor reading was older than usual, so the decision was postponed.', 'Moisture was near the middle of the range.'] },
]

const trend = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'].map((label, i) => ({
  label, moisture: [52, 50, 47, 43, 40, 38, 41][i], temperature: [23, 22, 26, 31, 33, 29, 30][i], humidity: [74, 76, 66, 52, 47, 58, 55][i],
}))

const daily: WaterPoint[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
  day, used: [1650, 1520, 1710, 1480, 1590, 1400, 1730][i], baseline: [2100, 2100, 2200, 2000, 2100, 1900, 2200][i],
}))

export const dashboardData: DashboardData = {
  fieldName: 'North Plot (Demo)', areaHa: 0.25, cropName: 'Tomato',
  avgMoisture: 43, temperature: 30, humidity: 55, waterTodayL: 1730, waterWeekL: 11080,
  irrigationStatus: 'Scheduled', latestDecision: decisions[0], trend, water: daily, decisions, sensors,
}

export const fieldData: FieldData = { name: 'North Plot (Demo)', zones, sensors }

export const cropData: Crop = {
  name: 'Tomato', variety: 'Demo hybrid', stage: 'Flowering', dayOfCycle: 52, cycleDays: 110,
  healthScore: 78, healthLabel: 'Mostly healthy, minor water stress in Zone A3',
  soil: [
    { label: 'Average moisture', value: '43%', status: 'warning' },
    { label: 'Soil pH', value: '6.5', status: 'good' },
    { label: 'Soil temperature', value: '26 °C', status: 'good' },
    { label: 'Salinity (EC)', value: '1.1 dS/m', status: 'good' },
  ],
  environment: [
    { label: 'Air temperature', value: '30 °C', status: 'warning' },
    { label: 'Humidity', value: '55%', status: 'good' },
    { label: 'Rain, next 24 h', value: '0 mm', status: 'neutral' },
    { label: 'Evapotranspiration', value: '5.2 mm/day', status: 'info' },
  ],
  waterRequirementMmPerDay: 5.5, waterReceivedMmToday: 3.9,
  insights: [
    { title: 'Flowering is water sensitive', text: 'Keep moisture steady between 45% and 65% to protect fruit set.', status: 'info' },
    { title: 'Zone A3 is drying fastest', text: 'It lost about 8 points of moisture since yesterday.', status: 'critical' },
    { title: 'Heat expected this afternoon', text: 'Irrigate in the morning to reduce evaporation losses.', status: 'warning' },
  ],
}

export const waterData: WaterData = {
  daily, savedPercent: 21, savedLitres: 3070,
  byZone: zones.map((z) => ({ zone: z.name, litres: z.waterUsedL })),
  history: [
    { id: 'h1', date: 'Today, 06:30', zone: 'Zone A3', durationMin: 25, litres: 240 },
    { id: 'h2', date: 'Yesterday, 06:30', zone: 'Zone B3', durationMin: 18, litres: 190 },
    { id: 'h3', date: '30 Nov, 06:30', zone: 'Zone A2', durationMin: 22, litres: 215 },
    { id: 'h4', date: '29 Nov, 06:30', zone: 'Zone A1', durationMin: 20, litres: 200 },
  ],
}
