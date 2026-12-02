// API layer. Today these return mock data. Later, replace the body of each
// function with a fetch() call to the Node/Express backend, e.g.
//   const res = await fetch(`${API_BASE_URL}/dashboard`); return res.json()
import { cropData, dashboardData, decisions, fieldData, waterData } from '../data/mockData'
import type { Crop, DashboardData, Decision, FieldData, WaterData } from '../types'

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

const delay = <T,>(data: T, ms = 300): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(data), ms))

export const getDashboardData = (): Promise<DashboardData> => delay(dashboardData)
export const getFieldData = (): Promise<FieldData> => delay(fieldData)
export const getCropData = (): Promise<Crop> => delay(cropData)
export const getIrrigationDecisions = (): Promise<Decision[]> => delay(decisions)
export const getWaterHistory = (): Promise<WaterData> => delay(waterData)
