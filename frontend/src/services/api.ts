// API layer. Today these return simulated frontend demo data.
// Later, replace function bodies with fetch() calls to your backend API.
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
  Crop,
  DashboardData,
  Decision,
  EdgeNode,
  EnvironmentPoint,
  FieldData,
  IrrigationPageData,
  WaterData,
} from '../types'

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

const delay = <T,>(data: T, ms = 180): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(data), ms))

export const getDashboardData = (): Promise<DashboardData> => delay(dashboardData)
export const getFieldData = (): Promise<FieldData> => delay(fieldData)
export const getCropData = (): Promise<Crop> => delay(cropData)
export const getIrrigationDecisions = (): Promise<Decision[]> => delay(decisions)
export const getIrrigationPageData = (): Promise<IrrigationPageData> => delay(irrigationPageData)
export const getEdgeNodeStatus = (): Promise<EdgeNode> => delay(edgeNode)
export const getWaterHistory = (): Promise<WaterData> => delay(waterData)
export const getEnvironmentData = (): Promise<EnvironmentPoint[]> => delay(environmentSeries)
