import type { Decision } from '../../types'
import StatusBadge from '../ui/StatusBadge'

const actionStatus = { Irrigate: 'info', Hold: 'good', Delay: 'warning' } as const

export default function DecisionHistory({ decisions }: { decisions: Decision[] }) {
  return (
    <ul className="divide-y divide-ink/10">
      {decisions.map((d) => (
        <li key={d.id} className="flex items-center justify-between gap-3 py-3">
          <div>
            <p className="text-sm font-medium">{d.zone} · {d.time}</p>
            <p className="text-xs text-ink/50">Moisture {d.moisture}% · Confidence {d.confidence}%</p>
          </div>
          <StatusBadge status={actionStatus[d.action]}>{d.action}{d.durationMin > 0 ? ` ${d.durationMin} min` : ''}</StatusBadge>
        </li>
      ))}
    </ul>
  )
}
