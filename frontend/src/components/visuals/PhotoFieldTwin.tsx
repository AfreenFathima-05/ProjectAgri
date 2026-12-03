import { useState } from 'react'
import { Layers, MapPin, Radio } from 'lucide-react'
import aerialFieldImg from '../../assets/digital-field-aerial.jpg'
import type { Zone } from '../../types'
import { moistureLabel, moistureStatus } from '../../utils/format'
import FieldMap from '../field/FieldMap'

interface Props {
  zones: Zone[]
  selectedId: string
  onSelect: (id: string) => void
  imageSrc?: string
  title?: string
  subtitle?: string
  allowSchematicToggle?: boolean
  heightClass?: string
}

const pinPositions: Record<string, { left: string; top: string }> = {
  z1: { left: '22%', top: '30%' },
  z2: { left: '50%', top: '28%' },
  z3: { left: '78%', top: '32%' },
  z4: { left: '24%', top: '68%' },
  z5: { left: '52%', top: '66%' },
  z6: { left: '77%', top: '70%' },
}

export default function PhotoFieldTwin({
  zones,
  selectedId,
  onSelect,
  imageSrc = aerialFieldImg,
  title = 'Aerial Field Monitor (Simulated Telemetry)',
  subtitle = 'Click any zone pin to inspect live demo soil probe readings',
  allowSchematicToggle = true,
  heightClass = 'h-[360px] sm:h-[430px]',
}: Props) {
  const [schematic, setSchematic] = useState(false)

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-sage-light p-1.5 text-forest"><Radio size={14} /></span>
          <div>
            <p className="text-xs font-bold text-forest">{title}</p>
            <p className="text-[11px] text-ink/55">{subtitle}</p>
          </div>
        </div>
        {allowSchematicToggle && (
          <button
            type="button"
            onClick={() => setSchematic((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-ivory px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-sage-light"
          >
            <Layers size={13} />
            {schematic ? 'Aerial Photo View' : 'Schematic Map'}
          </button>
        )}
      </div>

      {schematic ? (
        <div className="p-4">
          <FieldMap zones={zones} selectedId={selectedId} onSelect={onSelect} />
        </div>
      ) : (
        <div className={`relative w-full overflow-hidden ${heightClass}`}>
          <img src={imageSrc} alt={title} className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#134E2B]/60 via-transparent to-[#134E2B]/15" />

          {zones.map((z) => {
            const pos = pinPositions[z.id] ?? { left: '50%', top: '50%' }
            const selected = z.id === selectedId
            const status = moistureStatus(z.moisture)
            const dotColor =
              status === 'critical' ? 'bg-clay' : status === 'warning' ? 'bg-amberish' : status === 'info' ? 'bg-sky-500' : 'bg-lime'

            return (
              <button
                key={z.id}
                type="button"
                onClick={() => onSelect(z.id)}
                style={{ left: pos.left, top: pos.top }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-3 py-1.5 text-left shadow-elevated backdrop-blur-md transition duration-200 hover:scale-105 ${
                  selected
                    ? 'z-20 border-lime bg-forest text-white ring-2 ring-lime/70'
                    : 'z-10 border-white/40 bg-white/90 text-ink hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                  <span>{z.name}</span>
                  <MapPin size={11} className="opacity-70" />
                </div>
                <p className={`text-[11px] font-medium ${selected ? 'text-lime' : 'text-ink/70'}`}>
                  {z.moisture}% · {moistureLabel(status)}
                </p>
              </button>
            )
          })}

          <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-forest-dark shadow-sm backdrop-blur-sm">
            Overlay markers show simulated IoT zone telemetry
          </div>
        </div>
      )}
    </div>
  )
}
