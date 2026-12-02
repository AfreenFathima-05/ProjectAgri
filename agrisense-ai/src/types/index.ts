export type Status = 'good' | 'warning' | 'critical' | 'info' | 'neutral'

export interface Zone {
  id: string; name: string; crop: string; areaM2: number
  moisture: number; temperature: number; waterUsedL: number
  status: Status; sensorId: string; col: number; row: number
}
export interface Sensor {
  id: string; name: string; type: string; battery: number; signal: number
  status: Status; lastSeen: string
}
export interface Decision {
  id: string; time: string; zone: string
  action: 'Irrigate' | 'Hold' | 'Delay'; durationMin: number
  confidence: number; moisture: number; reasons: string[]
}
export interface TrendPoint { label: string; moisture: number; temperature: number; humidity: number }
export interface WaterPoint { day: string; used: number; baseline: number }
export interface IrrigationEvent { id: string; date: string; zone: string; durationMin: number; litres: number }
export interface Reading { label: string; value: string; status: Status }
export interface Crop {
  name: string; variety: string; stage: string; dayOfCycle: number; cycleDays: number
  healthScore: number; healthLabel: string
  soil: Reading[]; environment: Reading[]
  waterRequirementMmPerDay: number; waterReceivedMmToday: number
  insights: { title: string; text: string; status: Status }[]
}
export interface DashboardData {
  fieldName: string; areaHa: number; cropName: string
  avgMoisture: number; temperature: number; humidity: number
  waterTodayL: number; waterWeekL: number
  irrigationStatus: 'Idle' | 'Running' | 'Scheduled'
  latestDecision: Decision; trend: TrendPoint[]; water: WaterPoint[]
  decisions: Decision[]; sensors: Sensor[]
}
export interface FieldData { name: string; zones: Zone[]; sensors: Sensor[] }
export interface WaterData {
  daily: WaterPoint[]; byZone: { zone: string; litres: number }[]
  history: IrrigationEvent[]; savedPercent: number; savedLitres: number
}
