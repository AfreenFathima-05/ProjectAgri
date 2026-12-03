import type { Status } from '../types'

export const moistureStatus = (m: number): Status => (m < 30 ? 'critical' : m < 45 ? 'warning' : m <= 65 ? 'good' : 'info')
export const moistureLabel = (s: Status) => (s === 'good' ? 'In range' : s === 'info' ? 'Wet' : s === 'critical' ? 'Critical dry' : 'Dry')
export const fmtL = (n: number) => `${n.toLocaleString('en-IN')} L`

/** Demo-only logic for the What-if simulator. NOT an AI prediction. */
export function simulate(moisture: number, temp: number, humidity: number, minutes: number) {
  const gain = minutes * 0.5
  const loss = Math.max(0, temp - 20) * 0.35 + Math.max(0, 70 - humidity) * 0.05
  const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)))
  const projected = clamp(moisture + gain - loss)
  const withoutIrrigation = clamp(moisture - loss)
  const litres = Math.round(minutes * 10)
  const verdict = projected < 45 ? 'Under-irrigated' : projected > 65 ? 'Over-irrigated' : 'Within comfort range'
  const status: Status = projected < 45 ? 'warning' : projected > 65 ? 'info' : 'good'
  const recommendedAction: 'Irrigate' | 'Hold' | 'Delay' =
    withoutIrrigation < 45 ? 'Irrigate' : withoutIrrigation <= 65 ? 'Hold' : 'Delay'
  const reason =
    recommendedAction === 'Irrigate'
      ? `Without irrigation, moisture drops to ${withoutIrrigation}% (below the 45% target floor).`
      : recommendedAction === 'Hold'
        ? `Projected moisture without irrigation (${withoutIrrigation}%) remains in the 45–65% comfort band.`
        : `Soil is already wet (${withoutIrrigation}% without irrigation); delay watering to prevent runoff.`
  return { projected, withoutIrrigation, litres, verdict, status, recommendedAction, reason }
}
