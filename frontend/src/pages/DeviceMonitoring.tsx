import { useState } from 'react'
import { BatteryMedium, Camera, Cpu, Droplets, Radio, RefreshCw, Sun, Thermometer, Wifi } from 'lucide-react'
import { edgeNode, sensors } from '../data/mockData'
import { useAppContext } from '../context/AppContext'
import type { Sensor } from '../types'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'

const categoryIcon: Record<Sensor['category'], typeof Droplets> = {
  soil: Droplets,
  temperature: Thermometer,
  humidity: Radio,
  light: Sun,
  camera: Camera,
  controller: Cpu,
}

export default function DeviceMonitoring() {
  const { pushToast } = useAppContext()
  const [filter, setFilter] = useState<'all' | Sensor['category']>('all')
  const [pingingId, setPingingId] = useState<string | null>(null)

  const filtered = filter === 'all' ? sensors : sensors.filter((s) => s.category === filter)

  const handlePing = (s: Sensor) => {
    setPingingId(s.id)
    setTimeout(() => {
      setPingingId(null)
      pushToast(`Simulated ping OK for ${s.name} (${s.signal}% link)`)
    }, 450)
  }

  return (
    <>
      <PageHeader
        title="Device Monitoring"
        description="Inspect simulated IoT soil probes, environmental nodes, crop camera, and irrigation controller status."
      />
      <div className="mb-5"><DemoNote>Device statuses, battery levels, and ping tests are simulated frontend demonstrations.</DemoNote></div>

      <div className="mb-5">
        <EdgeAiCard node={edgeNode} />
      </div>

      {/* Category Filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'soil', 'temperature', 'humidity', 'light', 'camera', 'controller'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              filter === cat ? 'bg-forest text-white' : 'border border-ink/15 bg-white text-ink hover:bg-sage-light'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => {
          const Icon = categoryIcon[s.category]
          return (
            <article key={s.id} className="card card-pad flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-xl bg-sage-light p-2 text-forest"><Icon size={17} /></span>
                    <div>
                      <h2 className="font-semibold text-ink">{s.name}</h2>
                      <p className="text-xs text-ink/55">{s.type} · {s.zoneName}</p>
                    </div>
                  </div>
                  <StatusBadge status={s.status}>
                    {s.status === 'good' ? 'Online' : s.status === 'warning' ? 'Low Battery' : 'Attention'}
                  </StatusBadge>
                </div>

                <div className="mt-4 rounded-xl bg-ivory p-3">
                  <p className="text-[11px] text-ink/55">Latest Simulated Reading</p>
                  <p className="mt-0.5 text-sm font-bold text-ink">{s.readingLabel}</p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink/65">
                  <span className="inline-flex items-center gap-1"><BatteryMedium size={14} /> {s.battery}%</span>
                  <span className="inline-flex items-center gap-1"><Wifi size={14} /> {s.signal}% ({s.protocol})</span>
                  <span>Updated {s.lastSeen}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handlePing(s)}
                className="btn mt-4 w-full py-2 text-xs"
              >
                <RefreshCw size={13} className={pingingId === s.id ? 'animate-spin' : ''} />
                {pingingId === s.id ? 'Pinging node…' : 'Simulate Diagnostics Ping'}
              </button>
            </article>
          )
        })}
      </div>
    </>
  )
}
