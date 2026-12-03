export type Status = 'good' | 'warning' | 'critical' | 'info' | 'neutral'
export type LanguageCode = 'en' | 'ta' | 'hi'

export interface TrendPoint {
  label: string
  moisture: number
  temperature: number
  humidity: number
}

export interface Zone {
  id: string
  name: string
  crop: string
  areaM2: number
  moisture: number
  temperature: number
  ph: number
  ec: number
  waterUsedL: number
  status: Status
  sensorId: string
  col: number
  row: number
  irrigating?: boolean
  trend: TrendPoint[]
}

export interface Sensor {
  id: string
  name: string
  zoneName: string
  type: string
  category: 'soil' | 'temperature' | 'humidity' | 'light' | 'camera' | 'controller'
  depthCm?: number
  protocol: string
  readingMoisture: number
  readingLabel: string
  battery: number
  signal: number
  status: Status
  lastSeen: string
}

export interface DecisionFactor {
  label: string
  value: string
  impact: string
  weightPct: number
  status: Status
}

export interface Decision {
  id: string
  time: string
  zone: string
  action: 'Irrigate' | 'Hold' | 'Delay'
  durationMin: number
  waterEstimateL: number
  confidence: number
  moisture: number
  edgeLatencyMs: number
  reasons: string[]
  factors: DecisionFactor[]
}

export interface EdgeNode {
  id: string
  name: string
  modelName: string
  inferenceLatencyMs: number
  offlineAutonomyHours: number
  syncStatus: 'Synced' | 'Edge-Autonomous'
  lastSync: string
  status: Status
  localDecisionsToday: number
}

export interface WaterPoint {
  day: string
  used: number
  baseline: number
}

export interface IrrigationEvent {
  id: string
  date: string
  zone: string
  durationMin: number
  litres: number
  mode: 'Auto (Edge AI)' | 'Manual Demo'
}

export interface IrrigationSchedule {
  id: string
  zone: string
  time: string
  durationMin: number
  days: string
  active: boolean
}

export interface Reading {
  label: string
  value: string
  range: string
  status: Status
  explanation: string
}

export interface SoilHistoryPoint {
  day: string
  moisture: number
  temp: number
  ph: number
  ec: number
}

export interface CropTimelineStage {
  stage: string
  days: string
  status: 'completed' | 'current' | 'upcoming'
  note: string
}

export interface Crop {
  name: string
  variety: string
  stage: string
  dayOfCycle: number
  cycleDays: number
  targetMoistureMin: number
  targetMoistureMax: number
  healthScore: number
  healthLabel: string
  leafCondition: string
  suitabilityScore: number
  soil: Reading[]
  environment: Reading[]
  soilHistory: SoilHistoryPoint[]
  timeline: CropTimelineStage[]
  waterRequirementMmPerDay: number
  waterReceivedMmToday: number
  zoneStress: { zone: string; moisture: number; stressLevel: string; status: Status }[]
  insights: { title: string; text: string; status: Status }[]
}

export interface EnvironmentPoint {
  time: string
  temp: number
  humidity: number
  lightLux: number
  rainfallMm: number
}

export interface DiseaseScan {
  id: string
  timestamp: string
  imageName: string
  imageUrl: string
  cropName: string
  disease: string
  confidence: number
  severity: 'Low' | 'Moderate' | 'High'
  status: Status
  symptoms: string[]
  recommendations: string[]
}

export interface AppNotification {
  id: string
  title: string
  message: string
  time: string
  category: 'alert' | 'irrigation' | 'edge' | 'crop'
  status: Status
  read: boolean
}

export interface DashboardData {
  fieldName: string
  areaHa: number
  cropName: string
  avgMoisture: number
  temperature: number
  humidity: number
  cropHealthScore: number
  waterTodayL: number
  waterWeekL: number
  irrigationStatus: 'Idle' | 'Running' | 'Scheduled'
  edgeNode: EdgeNode
  latestDecision: Decision
  trend: TrendPoint[]
  water: WaterPoint[]
  decisions: Decision[]
  sensors: Sensor[]
}

export interface FieldData {
  name: string
  zones: Zone[]
  sensors: Sensor[]
}

export interface IrrigationPageData {
  decisions: Decision[]
  edgeNode: EdgeNode
  healthySensors: number
  totalSensors: number
  waterRequirementMmPerDay: number
  waterReceivedMmToday: number
  schedules: IrrigationSchedule[]
}

export interface WaterData {
  daily: WaterPoint[]
  byZone: { zone: string; litres: number }[]
  history: IrrigationEvent[]
  savedPercent: number
  savedLitres: number
  efficiencyScore: number
}

export interface AuthUser {
  _id?: string
  farmerName: string
  email: string
  role?: string
  authProvider: 'local' | 'google'
  avatarUrl?: string
  farmName: string
  farmLocation?: string
  farmAreaHa?: number
  primaryCrop?: string
  language?: LanguageCode
  isDemoSession?: boolean
}

export interface UserSettings {
  farmerName: string
  role: string
  email: string
  farmName: string
  farmLocation: string
  farmAreaHa: number
  primaryCrop: string
  language: LanguageCode
  enable3D: boolean
  moistureMin: number
  moistureMax: number
  notifications: {
    criticalMoisture: boolean
    diseaseAlerts: boolean
    edgeOffline: boolean
    dailySummary: boolean
  }
}
