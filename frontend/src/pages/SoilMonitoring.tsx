import { lazy, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getCropData, getFieldData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import ChartCard from '../components/ui/ChartCard'
import StatusBadge from '../components/ui/StatusBadge'
import SceneWrapper from '../components/three/SceneWrapper'

const SoilCrossSection3D = lazy(() => import('../components/three/SoilCrossSection3D'))

function Soil2DFallback({ moisture, temp, ph, ec }: { moisture: number; temp: number; ph: number; ec: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/10">
      <div className="bg-[#598350] px-4 py-2 text-xs font-semibold text-white">Surface Canopy & Drip Layer</div>
      <div className="bg-[#4D3928] px-4 py-5 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-lime">Topsoil Root Zone (0–25 cm)</p>
        <p className="mt-1 text-sm">Moisture: <strong>{moisture}%</strong> · Soil Temp: <strong>{temp} °C</strong></p>
      </div>
      <div className="bg-[#6D543D] px-4 py-4 text-white/90">
        <p className="text-xs font-bold uppercase tracking-wider text-white/75">Subsoil Retention Layer (25–50 cm)</p>
        <p className="mt-1 text-xs">pH {ph} · EC {ec} dS/m</p>
      </div>
      <div className="bg-[#4B443C] px-4 py-3 text-xs text-white/75">Mineral Bedrock Base</div>
    </div>
  )
}

export default function SoilMonitoring() {
  const { data: crop, loading: cropLoading } = useAsync(getCropData)
  const { data: field, loading: fieldLoading } = useAsync(getFieldData)
  const [zoneId, setZoneId] = useState('z1')
  const [metric, setMetric] = useState<'moisture' | 'temp' | 'ph' | 'ec'>('moisture')

  if (cropLoading || fieldLoading || !crop || !field) return <LoadingState />

  const zone = field.zones.find((z) => z.id === zoneId) ?? field.zones[0]
  const metricLabel =
    metric === 'moisture' ? 'Moisture (%)' : metric === 'temp' ? 'Soil Temp (°C)' : metric === 'ph' ? 'Soil pH' : 'EC (dS/m)'

  return (
    <>
      <PageHeader
        title="Soil Monitoring"
        description="Inspect multi-depth root-zone moisture, soil temperature, pH, electrical conductivity, and 3D soil cross-section."
        action={
          <select
            aria-label="Select zone"
            value={zone.id}
            onChange={(e) => setZoneId(e.target.value)}
            className="input-field w-auto text-xs font-semibold"
          >
            {field.zones.map((z) => (
              <option key={z.id} value={z.id}>{z.name} ({z.moisture}%)</option>
            ))}
          </select>
        }
      />

      <div className="mb-5">
        <DemoNote>Soil profile readings and 3D moisture particle distribution are simulated frontend demonstrations.</DemoNote>
      </div>

      {/* 3D Soil Cross Section */}
      <SceneWrapper
        title={`3D Soil Cross-Section · ${zone.name}`}
        subtitle="Topsoil, subsoil, plant root network, moisture distribution & 20cm probe"
        heightClass="h-[360px] sm:h-[410px]"
        fallback={<Soil2DFallback moisture={zone.moisture} temp={zone.temperature} ph={zone.ph} ec={zone.ec} />}
      >
        <SoilCrossSection3D moisture={zone.moisture} temperature={zone.temperature} ph={zone.ph} ec={zone.ec} />
      </SceneWrapper>

      {/* Soil Metric Cards with Explanations */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {crop.soil.map((item) => (
          <section key={item.label} className="card card-pad flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-ink/60">{item.label}</p>
                <StatusBadge status={item.status}>{item.status === 'good' ? 'Optimal' : 'Watch'}</StatusBadge>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-ink">{item.value}</p>
              <p className="mt-1 text-[11px] font-medium text-forest">Suitable range: {item.range}</p>
            </div>
            <p className="mt-3 border-t border-ink/10 pt-2.5 text-xs text-ink/65">{item.explanation}</p>
          </section>
        ))}
      </div>

      {/* Historical Soil Trend with Parameter Tabs */}
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">7-Day Soil Parameter History</h2>
          <div className="flex flex-wrap gap-1.5">
            {(['moisture', 'temp', 'ph', 'ec'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMetric(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  metric === tab ? 'bg-forest text-white' : 'border border-ink/15 bg-white text-ink hover:bg-sage-light'
                }`}
              >
                {tab === 'moisture' ? 'Moisture' : tab === 'temp' ? 'Temperature' : tab.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <ChartCard title={`Weekly ${metricLabel}`} subtitle="Simulated daily probe averages">
          <ResponsiveContainer>
            <LineChart data={crop.soilHistory}>
              <CartesianGrid stroke="#17251E1A" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={38} />
              <Tooltip />
              <Line type="monotone" dataKey={metric} name={metricLabel} stroke="#123C2D" strokeWidth={2.5} dot={{ r: 4, fill: '#C5DD83', stroke: '#123C2D' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}
