import { BatteryMedium, Droplets, Wifi } from 'lucide-react'
import type { Sensor } from '../../types'
import StatusBadge from '../ui/StatusBadge'

export default function SensorCard({ sensor }: { sensor: Sensor }) {
  const label = sensor.status === 'good' ? 'Healthy' : sensor.status === 'warning' ? 'Check soon' : 'Needs attention'
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {sensor.name} <span className="text-xs font-normal text-ink/50">· {sensor.zoneName} ({sensor.depthCm} cm · {sensor.protocol})</span>
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-ink/50">
          <span className="inline-flex items-center gap-1"><Droplets size={13} />{sensor.readingMoisture}%</span>
          <span className="inline-flex items-center gap-1"><BatteryMedium size={13} />{sensor.battery}%</span>
          <span className="inline-flex items-center gap-1"><Wifi size={13} />{sensor.signal}%</span>
          <span>{sensor.lastSeen}</span>
        </p>
      </div>
      <StatusBadge status={sensor.status}>{label}</StatusBadge>
    </div>
  )
}
