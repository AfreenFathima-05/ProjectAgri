import type { Status } from '../../types'
import { statusColor } from './StatusBadge'

export default function Meter({ value, status = 'good', label }: { value: number; status?: Status; label?: string }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 w-full overflow-hidden rounded-full bg-sage">
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, value)}%`, background: statusColor[status] }} />
    </div>
  )
}
