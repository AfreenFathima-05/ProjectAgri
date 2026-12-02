import { Droplets, Thermometer } from 'lucide-react'
import type { Zone } from '../../types'
import { moistureStatus } from '../../utils/format'
import Meter from '../ui/Meter'
import StatusBadge from '../ui/StatusBadge'

export default function FieldZoneCard({ zone, selected, onSelect }: { zone: Zone; selected?: boolean; onSelect?: () => void }) {
  const s = moistureStatus(zone.moisture)
  return (
    <button onClick={onSelect} aria-pressed={selected}
      className={`card card-pad w-full text-left transition ${selected ? 'ring-2 ring-forest' : 'hover:bg-sage-light'}`}>
      <div className="flex items-center justify-between">
        <span className="font-medium">{zone.name}</span>
        <StatusBadge status={s}>{s === 'good' ? 'In range' : s === 'info' ? 'Wet' : 'Dry'}</StatusBadge>
      </div>
      <div className="mt-3"><Meter value={zone.moisture} status={s} label={`${zone.name} moisture`} /></div>
      <div className="mt-2 flex items-center gap-4 text-xs text-ink/60">
        <span className="inline-flex items-center gap-1"><Droplets size={13} />{zone.moisture}%</span>
        <span className="inline-flex items-center gap-1"><Thermometer size={13} />{zone.temperature} °C</span>
      </div>
    </button>
  )
}
