import {
  cropData,
  dashboardData,
  decisions,
  edgeNode,
  environmentSeries,
  fieldData,
  irrigationPageData,
  waterData,
} from '../data/mockData'
import type {
  AuthUser,
  Crop,
  DashboardData,
  Decision,
  EdgeNode,
  EnvironmentPoint,
  FieldData,
  IrrigationPageData,
  UserSettings,
  WaterData,
} from '../types'

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
export const AUTH_STORAGE_KEY = 'agrisense_auth_v1'
export const UNAUTHORIZED_EVENT = 'agrisense:unauthorized'

export class ApiError extends Error {
  status: number
  errors?: { field?: string; message: string }[]
  constructor(message: string, status: number, errors?: { field?: string; message: string }[]) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

export function getStoredToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.token ?? null
  } catch {
    return null
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean; rawText?: boolean } = {},
): Promise<T> {
  const { skipAuth = false, rawText = false, headers: customHeaders, body, ...rest } = options
  const token = skipAuth ? null : getStoredToken()
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(customHeaders as Record<string, string> | undefined),
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body,
  })

  if (res.status === 401 && !skipAuth && token) {
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
  }

  if (rawText) {
    const text = await res.text()
    if (!res.ok) throw new ApiError(text || 'Request failed', res.status)
    return text as unknown as T
  }

  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(json.message || `Request failed (${res.status})`, res.status, json.errors)
  }
  return json as T
}

// ---- Health ----
export const checkHealthApi = () =>
  apiRequest<{ success: boolean; database: { connected: boolean; configured: boolean } }>('/health', { skipAuth: true })

// ---- Auth & User Profile ----
export interface AuthResponse {
  token: string
  user: AuthUser
  message: string
  isDemoGoogleAuth?: boolean
}

export const loginAccountApi = (payload: { email: string; password: string }) =>
  apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload), skipAuth: true })

export const registerAccountApi = (payload: {
  farmerName: string
  email: string
  password: string
  farmName?: string
}) => apiRequest<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload), skipAuth: true })

export const googleAuthApi = (payload: { email: string; farmerName: string; idToken?: string }) =>
  apiRequest<AuthResponse>('/auth/google', { method: 'POST', body: JSON.stringify(payload), skipAuth: true })

export const getMeApi = () => apiRequest<{ success: boolean; user: AuthUser & Partial<UserSettings> }>('/auth/me')

export const updateProfileApi = (payload: Partial<UserSettings>) =>
  apiRequest<{ success: boolean; user: AuthUser & Partial<UserSettings>; message: string }>('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const changePasswordApi = (payload: { currentPassword: string; newPassword: string }) =>
  apiRequest<{ success: boolean; message: string }>('/users/change-password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

// ---- Farms & Fields ----
export interface BackendFarm {
  _id: string
  name: string
  location: string
  areaHa: number
  primaryCrop: string
  soilType: string
  irrigationType: string
  edgeGatewayName: string
  status: string
}

export interface BackendField {
  _id: string
  farm: string
  name: string
  crop: string
  areaM2: number
  moisture: number
  temperature: number
  ph: number
  ec: number
  waterUsedL: number
  status: 'good' | 'warning' | 'critical' | 'info' | 'neutral'
  col: number
  row: number
  irrigating: boolean
}

export const getFarmsApi = () => apiRequest<{ success: boolean; data: BackendFarm[] }>('/farms?limit=50')
export const createFarmApi = (payload: Partial<BackendFarm>) =>
  apiRequest<{ success: boolean; data: BackendFarm }>('/farms', { method: 'POST', body: JSON.stringify(payload) })
export const updateFarmApi = (id: string, payload: Partial<BackendFarm>) =>
  apiRequest<{ success: boolean; data: BackendFarm }>(`/farms/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
export const deleteFarmApi = (id: string) =>
  apiRequest<{ success: boolean; message: string }>(`/farms/${id}`, { method: 'DELETE' })

export const getFieldsApi = (farmId?: string) =>
  apiRequest<{ success: boolean; data: BackendField[] }>(`/fields${farmId ? `?farmId=${farmId}` : ''}`)
export const createFieldApi = (payload: Partial<BackendField> & { farm: string; name: string; areaM2: number }) =>
  apiRequest<{ success: boolean; data: BackendField }>('/fields', { method: 'POST', body: JSON.stringify(payload) })
export const updateFieldApi = (id: string, payload: Partial<BackendField>) =>
  apiRequest<{ success: boolean; data: BackendField }>(`/fields/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
export const deleteFieldApi = (id: string) =>
  apiRequest<{ success: boolean; message: string }>(`/fields/${id}`, { method: 'DELETE' })

// ---- Sensors & Readings ----
export interface BackendSensor {
  _id: string
  farm: string
  field?: string | null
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
  online: boolean
  status: 'good' | 'warning' | 'critical' | 'info' | 'neutral'
  lastSeenAt: string
}

export interface BackendReading {
  _id: string
  sensor: string | { _id: string; name: string; zoneName: string; category: string }
  farm: string
  field?: string | null
  moisture: number
  temperature: number
  humidity: number
  ph: number
  ec: number
  lightLux: number
  rainfallMm: number
  source: 'sensor' | 'simulated'
  recordedAt: string
}

export const getSensorsApi = (params?: { farmId?: string; category?: string }) => {
  const qs = new URLSearchParams()
  if (params?.farmId) qs.set('farmId', params.farmId)
  if (params?.category && params.category !== 'all') qs.set('category', params.category)
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return apiRequest<{ success: boolean; data: BackendSensor[] }>(`/sensors${suffix}`)
}
export const createSensorApi = (payload: Partial<BackendSensor> & { farm: string; name: string }) =>
  apiRequest<{ success: boolean; data: BackendSensor }>('/sensors', { method: 'POST', body: JSON.stringify(payload) })
export const updateSensorApi = (id: string, payload: Partial<BackendSensor>) =>
  apiRequest<{ success: boolean; data: BackendSensor }>(`/sensors/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
export const deleteSensorApi = (id: string) =>
  apiRequest<{ success: boolean; message: string }>(`/sensors/${id}`, { method: 'DELETE' })

export const getReadingsApi = (params?: { startDate?: string; endDate?: string; limit?: number }) => {
  const qs = new URLSearchParams()
  if (params?.startDate) qs.set('startDate', params.startDate)
  if (params?.endDate) qs.set('endDate', params.endDate)
  if (params?.limit) qs.set('limit', String(params.limit))
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return apiRequest<{ success: boolean; data: BackendReading[] }>(`/readings${suffix}`)
}
export const createReadingApi = (payload: {
  sensor: string
  moisture: number
  temperature: number
  humidity: number
  ph?: number
  ec?: number
  lightLux?: number
  rainfallMm?: number
  source?: 'sensor' | 'simulated'
}) => apiRequest<{ success: boolean; data: BackendReading }>('/readings', { method: 'POST', body: JSON.stringify(payload) })

// ---- Dashboard ----
export interface BackendDashboardResponse {
  success: boolean
  data: {
    totalFarms: number
    totalFields: number
    totalAreaHa: number
    activeSensors: number
    totalSensors: number
    avgMoisture: number | null
    temperature: number | null
    humidity: number | null
    cropHealthScore: number | null
    waterTodayL: number
    waterWeekL: number
    irrigationStatus: 'Idle' | 'Running' | 'Scheduled'
    latestDecision: BackendIrrigation | null
    decisions: BackendIrrigation[]
    sensors: BackendSensor[]
    recentNotifications: BackendNotification[]
    trend: { label: string; moisture: number; temperature: number; humidity: number }[]
  }
}
export const getDashboardSummaryApi = () => apiRequest<BackendDashboardResponse>('/dashboard')

// ---- Crops ----
export interface BackendCrop {
  _id: string
  farm: string
  field?: string | null
  name: string
  variety: string
  plantingDate: string
  stage: 'Germination' | 'Vegetative' | 'Flowering' | 'Fruiting' | 'Ripening' | 'Harvest'
  dayOfCycle: number
  cycleDays: number
  targetMoistureMin: number
  targetMoistureMax: number
  healthScore: number
  healthLabel: string
  leafCondition: string
  suitabilityScore: number
  waterRequirementMmPerDay: number
  waterReceivedMmToday: number
  insights: { title: string; text: string; status: 'good' | 'warning' | 'critical' | 'info' | 'neutral' }[]
}

export const getCropsApi = () => apiRequest<{ success: boolean; data: BackendCrop[] }>('/crops')
export const createCropApi = (payload: Partial<BackendCrop> & { farm: string; name: string }) =>
  apiRequest<{ success: boolean; data: BackendCrop }>('/crops', { method: 'POST', body: JSON.stringify(payload) })
export const updateCropApi = (id: string, payload: Partial<BackendCrop>) =>
  apiRequest<{ success: boolean; data: BackendCrop }>(`/crops/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
export const deleteCropApi = (id: string) =>
  apiRequest<{ success: boolean; message: string }>(`/crops/${id}`, { method: 'DELETE' })

// ---- Disease Detection ----
export interface BackendDiseaseScan {
  _id: string
  imageName: string
  imageUrl: string
  cropName: string
  disease: string
  confidence: number | null
  isDemoResult: boolean
  modelConfigured: boolean
  severity: 'Low' | 'Moderate' | 'High' | 'Unknown'
  status: 'good' | 'warning' | 'critical' | 'info' | 'neutral'
  symptoms: string[]
  recommendations: string[]
  scannedAt: string
}

export const scanDiseaseImageApi = (formData: FormData) =>
  apiRequest<{ success: boolean; message: string; data: BackendDiseaseScan }>('/disease/scan', {
    method: 'POST',
    body: formData,
  })
export const getDiseaseHistoryApi = () =>
  apiRequest<{ success: boolean; data: BackendDiseaseScan[] }>('/disease/history?limit=20')
export const deleteDiseaseScanApi = (id: string) =>
  apiRequest<{ success: boolean; message: string }>(`/disease/${id}`, { method: 'DELETE' })

// ---- Irrigation ----
export interface BackendIrrigation {
  _id: string
  farm: string
  field?: string | null
  zone: string
  action: 'Irrigate' | 'Hold' | 'Delay'
  mode: 'auto' | 'manual'
  commandStatus: 'OFF' | 'ON_SIMULATED' | 'SCHEDULED'
  manualOverride: boolean
  isSimulated: boolean
  durationMin: number
  waterEstimateL: number
  confidence: number
  moistureAtDecision: number
  edgeLatencyMs: number
  reasons: string[]
  factors: { label: string; value: string; impact: string; weightPct: number; status: 'good' | 'warning' | 'critical' | 'info' | 'neutral' }[]
  schedule: { time: string; days: string; active: boolean }
  createdAt: string
}

export const getIrrigationsApi = () =>
  apiRequest<{ success: boolean; meta: { healthySensors: number; totalSensors: number }; data: BackendIrrigation[] }>('/irrigation?limit=20')
export const evaluateIrrigationApi = (payload: {
  farm: string
  field?: string
  zone: string
  moisture: number
  temperature?: number
  humidity?: number
  mode?: 'auto' | 'manual'
}) => apiRequest<{ success: boolean; note: string; data: BackendIrrigation }>('/irrigation/evaluate', { method: 'POST', body: JSON.stringify(payload) })
export const sendIrrigationCommandApi = (
  id: string,
  payload: { command: 'ON_SIMULATED' | 'OFF'; manualOverride?: boolean; durationMin?: number },
) => apiRequest<{ success: boolean; message: string; data: BackendIrrigation }>(`/irrigation/${id}/command`, { method: 'POST', body: JSON.stringify(payload) })
export const updateIrrigationScheduleApi = (
  id: string,
  payload: { time?: string; days?: string; active?: boolean },
) => apiRequest<{ success: boolean; data: BackendIrrigation }>(`/irrigation/${id}/schedule`, { method: 'PUT', body: JSON.stringify(payload) })

// ---- Water Intelligence ----
export interface BackendWaterResponse {
  success: boolean
  data: {
    daily: { day: string; used: number; baseline: number }[]
    byZone: { zone: string; litres: number }[]
    history: { _id: string; zone: string; litres: number; baselineLitres: number; durationMin: number; mode: 'Auto (Edge AI)' | 'Manual Demo'; recordedAt: string }[]
    totalUsedLitres: number
    savedLitres: number
    savedPercent: number
    efficiencyScore: number
    insights: string[]
  }
}
export const getWaterIntelligenceApi = () => apiRequest<BackendWaterResponse>('/water')
export const logWaterUsageApi = (payload: { farm: string; zone: string; litres: number; durationMin?: number; mode?: 'Auto (Edge AI)' | 'Manual Demo' }) =>
  apiRequest<{ success: boolean }>('/water', { method: 'POST', body: JSON.stringify(payload) })

// ---- Public Stateless Tools (What-if Simulator & Crop Recommendations) ----
export interface WhatIfBackendResult {
  isSimulation: boolean
  note: string
  outcomes: {
    projectedMoisture: number
    withoutIrrigationMoisture: number
    estimatedWaterL: number
    verdict: string
    status: 'good' | 'warning' | 'critical' | 'info' | 'neutral'
    recommendedAction: 'Irrigate' | 'Hold' | 'Delay'
    stressIndicator: string
  }
}

export const simulateWhatIfApi = (payload: { moisture: number; temperature: number; humidity: number; durationMin: number }) =>
  apiRequest<{ success: boolean; data: WhatIfBackendResult }>('/simulator/what-if', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  })

export interface CropRecBackendResult {
  isRuleBasedDemo: boolean
  disclaimer: string
  recommendations: {
    cropName: string
    suitabilityScore: number
    waterRequirement: string
    sunlightRequirement: string
    explanation: string
    idealRanges: { ph: [number, number]; moisture: [number, number]; temp: [number, number] }
  }[]
}

export const getCropRecommendationsApi = (payload: {
  soilType: string
  ph: number
  moisture: number
  temperature: number
  humidity: number
  sunlightHours: number
}) =>
  apiRequest<{ success: boolean; data: CropRecBackendResult }>('/recommendations', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  })

// ---- Advisory ----
export const getAdvisoriesApi = (language: string) =>
  apiRequest<{
    success: boolean
    data: {
      language: string
      tips: Record<string, string>
      history: { _id: string; question: string; message: string; createdAt: string }[]
    }
  }>(`/advisory?language=${language}`)

export const createAdvisoryApi = (payload: { language: string; category?: string; cropContext?: string; question?: string }) =>
  apiRequest<{ success: boolean; data: { _id: string; question: string; message: string; createdAt: string }; tips: Record<string, string> }>('/advisory', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

// ---- Notifications ----
export interface BackendNotification {
  _id: string
  title: string
  message: string
  category: 'alert' | 'irrigation' | 'edge' | 'crop' | 'system'
  status: 'good' | 'warning' | 'critical' | 'info' | 'neutral'
  read: boolean
  createdAt: string
}
export const getNotificationsApi = () =>
  apiRequest<{ success: boolean; unreadCount: number; data: BackendNotification[] }>('/notifications?limit=50')
export const createNotificationApi = (payload: { title: string; message: string; category?: string; status?: string }) =>
  apiRequest<{ success: boolean; data: BackendNotification }>('/notifications', { method: 'POST', body: JSON.stringify(payload) })
export const markNotificationReadApi = (id: string, read: boolean) =>
  apiRequest<{ success: boolean; data: BackendNotification }>(`/notifications/${id}/read`, { method: 'PUT', body: JSON.stringify({ read }) })
export const markAllNotificationsReadApi = () =>
  apiRequest<{ success: boolean }>('/notifications/read-all', { method: 'PUT' })
export const deleteNotificationApi = (id: string) =>
  apiRequest<{ success: boolean }>(`/notifications/${id}`, { method: 'DELETE' })

// ---- Reports ----
export const getSummaryReportApi = () =>
  apiRequest<{
    success: boolean
    data: { farmsCount: number; cropsCount: number; readingsCount: number; irrigationsCount: number; totalWaterUsedL: number; estimatedWaterSavedL: number }
  }>('/reports/summary')
export const getSoilReportApi = (qs = '') => apiRequest<{ success: boolean; data: BackendReading[] }>(`/reports/soil${qs}`)
export const getIrrigationReportApi = (qs = '') => apiRequest<{ success: boolean; data: BackendIrrigation[] }>(`/reports/irrigation${qs}`)
export const getWaterReportApi = (qs = '') =>
  apiRequest<{ success: boolean; data: { _id: string; zone: string; litres: number; baselineLitres: number; durationMin: number; mode: string; recordedAt: string }[] }>(`/reports/water${qs}`)
export const exportReportCsvApi = (type: 'soil' | 'irrigation' | 'water', qs = '') =>
  apiRequest<string>(`/reports/export?type=${type}${qs ? `&${qs.replace(/^\?/, '')}` : ''}`, { rawText: true })

// ---- One-Click Starter Farm Seeder (uses real POST endpoints in MongoDB) ----
export async function initializeStarterFarmInDb(farmName: string, location: string) {
  const farmRes = await createFarmApi({
    name: farmName || 'North Plot Farm',
    location: location || 'Coimbatore, Tamil Nadu',
    areaHa: 2.4,
    primaryCrop: 'Tomato',
    soilType: 'Loam',
    irrigationType: 'Drip',
  })
  const farmId = farmRes.data._id

  const zoneDefs = [
    { name: 'Zone A1', crop: 'Tomato', moisture: 71, temperature: 27, ph: 6.5, ec: 1.1, col: 0, row: 0, status: 'good' as const },
    { name: 'Zone A2', crop: 'Tomato', moisture: 64, temperature: 28, ph: 6.4, ec: 1.2, col: 1, row: 0, status: 'good' as const },
    { name: 'Zone A3', crop: 'Tomato', moisture: 38, temperature: 30, ph: 6.7, ec: 1.4, col: 2, row: 0, status: 'critical' as const },
    { name: 'Zone B1', crop: 'Chilli Pepper', moisture: 74, temperature: 27, ph: 6.3, ec: 1.0, col: 0, row: 1, status: 'good' as const },
  ]

  const fields = await Promise.all(
    zoneDefs.map((z) =>
      createFieldApi({
        farm: farmId,
        name: z.name,
        crop: z.crop,
        areaM2: 4000,
        moisture: z.moisture,
        temperature: z.temperature,
        ph: z.ph,
        ec: z.ec,
        waterUsedL: 350,
        status: z.status,
        col: z.col,
        row: z.row,
      }),
    ),
  )

  const sensors = await Promise.all(
    fields.map((f, idx) =>
      createSensorApi({
        farm: farmId,
        field: f.data._id,
        name: `Soil Probe ${f.data.name.replace('Zone ', '')}`,
        zoneName: f.data.name,
        category: 'soil',
        depthCm: 20,
        battery: [91, 82, 54, 94][idx],
        signal: [94, 88, 76, 92][idx],
      }),
    ),
  )

  await Promise.all([
    createReadingApi({ sensor: sensors[0].data._id, moisture: 71, temperature: 27, humidity: 72, ph: 6.5, ec: 1.1, lightLux: 46000, source: 'simulated' }),
    createReadingApi({ sensor: sensors[2].data._id, moisture: 38, temperature: 30, humidity: 64, ph: 6.7, ec: 1.4, lightLux: 52000, source: 'simulated' }),
    createCropApi({
      farm: farmId,
      field: fields[0].data._id,
      name: 'Tomato',
      variety: 'Arka Rakshak (Hybrid)',
      stage: 'Flowering',
      dayOfCycle: 52,
      cycleDays: 110,
      healthScore: 92,
      waterRequirementMmPerDay: 5.2,
      waterReceivedMmToday: 4.4,
      insights: [
        { title: 'Flowering stage protection', text: 'Keep Zone A3 moisture above 45% to prevent blossom drop.', status: 'info' },
        { title: 'Zone A3 drying fastest', text: 'Row A3 needs a 20-minute drip pulse.', status: 'critical' },
      ],
    }),
    evaluateIrrigationApi({ farm: farmId, field: fields[2].data._id, zone: 'Zone A3', moisture: 38, temperature: 30, humidity: 64, mode: 'auto' }),
    logWaterUsageApi({ farm: farmId, zone: 'Zone A3', litres: 240, durationMin: 22, mode: 'Auto (Edge AI)' }),
    logWaterUsageApi({ farm: farmId, zone: 'Zone A1', litres: 310, durationMin: 28, mode: 'Auto (Edge AI)' }),
    createNotificationApi({
      title: 'Zone A3 Moisture Below Threshold',
      message: 'Soil Probe A3 reported 38% VWC (target 45–65%).',
      category: 'alert',
      status: 'critical',
    }),
  ])

  return farmRes.data
}

// ---- Guest fallback exports (only used when not logged in) ----
const delay = <T,>(data: T, ms = 120): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(data), ms))
export const getDashboardData = (): Promise<DashboardData> => delay(dashboardData)
export const getFieldData = (): Promise<FieldData> => delay(fieldData)
export const getCropData = (): Promise<Crop> => delay(cropData)
export const getIrrigationDecisions = (): Promise<Decision[]> => delay(decisions)
export const getIrrigationPageData = (): Promise<IrrigationPageData> => delay(irrigationPageData)
export const getEdgeNodeStatus = (): Promise<EdgeNode> => delay(edgeNode)
export const getWaterHistory = (): Promise<WaterData> => delay(waterData)
export const getEnvironmentData = (): Promise<EnvironmentPoint[]> => delay(environmentSeries)
