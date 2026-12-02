import type { Zone } from '../../types'
import { moistureStatus } from '../../utils/format'
import { statusColor } from '../ui/StatusBadge'

const W = 190, H = 150, GAP = 8, PAD = 12

/** Simple SVG illustration of the field. Each zone is clickable. */
export default function FieldMap({ zones, selectedId, onSelect }: { zones: Zone[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <svg viewBox="0 0 640 340" className="w-full rounded-xl bg-sage-light" role="group" aria-label="Digital field map (demo)">
      {zones.map((z) => {
        const x = PAD + z.col * (W + GAP), y = PAD + z.row * (H + GAP)
        const color = statusColor[moistureStatus(z.moisture)]
        const selected = z.id === selectedId
        return (
          <g key={z.id} onClick={() => onSelect(z.id)} className="cursor-pointer" tabIndex={0} role="button" aria-label={`${z.name}, moisture ${z.moisture}%`}
             onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(z.id)}>
            <rect x={x} y={y} width={W} height={H} rx={8} fill="#E6DCC8" stroke={selected ? '#1F5A38' : '#c9bda3'} strokeWidth={selected ? 3 : 1} />
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={i} x1={x + 14} x2={x + W - 14} y1={y + 24 + i * 13} y2={y + 24 + i * 13} stroke="#4E8B3A" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
            ))}
            <text x={x + 12} y={y + 15} fontSize={12} fontWeight={600} fill="#1C2420">{z.name}</text>
            <circle cx={x + W - 18} cy={y + H - 18} r={9} fill="white" stroke={color} strokeWidth={3} />
            <circle cx={x + W - 18} cy={y + H - 18} r={3} fill={color} />
            <text x={x + 12} y={y + H - 10} fontSize={13} fontWeight={600} fill="#1C2420">{z.moisture}%</text>
          </g>
        )
      })}
    </svg>
  )
}
