import type { Decision } from '../../types'
import StatusBadge from '../ui/StatusBadge'

const actionStatus = { Irrigate: 'info', Hold: 'good', Delay: 'warning' } as const

interface Props {
  decisions: Decision[]
  selectedId?: string
  onSelect?: (id: string) => void
}

export default function DecisionHistory({ decisions, selectedId, onSelect }: Props) {
  return (
    <ul className="divide-y divide-ink/10">
      {decisions.map((d) => {
        const selected = selectedId === d.id
        const content = (
          <>
            <div className="text-left">
              <p className="text-sm font-medium">{d.zone} · {d.time}</p>
              <p className="text-xs text-ink/50">Moisture {d.moisture}% · Confidence {d.confidence}% · Edge {d.edgeLatencyMs} ms</p>
            </div>
            <StatusBadge status={actionStatus[d.action]}>{d.action}{d.durationMin > 0 ? ` ${d.durationMin} min` : ''}</StatusBadge>
          </>
        )
        return (
          <li key={d.id}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(d.id)}
                aria-pressed={selected}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-2 py-3 transition ${selected ? 'bg-sage-light ring-1 ring-forest/30' : 'hover:bg-sage-light/60'}`}
              >
                {content}
              </button>
            ) : (
              <div className="flex items-center justify-between gap-3 py-3">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
