import { lazy, useState } from 'react'
import { getFieldData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { moistureLabel, moistureStatus } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'
import FieldMap from '../components/field/FieldMap'
import FieldZoneCard from '../components/field/FieldZoneCard'
import SensorCard from '../components/dashboard/SensorCard'
import SoilMoistureChart from '../components/charts/SoilMoistureChart'
import SceneWrapper from '../components/three/SceneWrapper'

const DigitalFarm3D = lazy(() => import('../components/three/DigitalFarm3D'))

export default function DigitalField() {
  const { data, loading } = useAsync(getFieldData)
  const { demoIrrigationActive } = useAppContext()
  const [selectedId, setSelectedId] = useState('z3')

  if (loading || !data) return <LoadingState />

  const zone = data.zones.find((z) => z.id === selectedId) ?? data.zones[0]
  const sensor = data.sensors.find((s) => s.id === zone.sensorId)
  const s = moistureStatus(zone.moisture)

  return (
    <>
      <PageHeader
        title="Digital Field Twin"
        description="Interactive 3D farm model with selectable crop zones, IoT sensor locations, and simulated drip pipelines."
      />
      <div className="mb-5">
        <DemoNote>Interactive 3D twin and 2D fallback use simulated zone readings and do not represent live survey telemetry.</DemoNote>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SceneWrapper
            title="3D Digital Farm Twin"
            subtitle="Click any crop zone in 3D or drag to inspect sensor nodes and active drip pipes"
            heightClass="h-[380px] sm:h-[430px]"
            fallback={<FieldMap zones={data.zones} selectedId={zone.id} onSelect={setSelectedId} />}
          >
            <DigitalFarm3D
              zones={data.zones}
              selectedId={zone.id}
              onSelect={setSelectedId}
              irrigatingOverride={zone.id === 'z3' ? demoIrrigationActive : undefined}
            />
          </SceneWrapper>
        </div>

        <section className="card card-pad flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold">{zone.name}</h2>
              <StatusBadge status={s}>{moistureLabel(s)}</StatusBadge>
            </div>
            <p className="mt-1 text-xs text-ink/55">Crop: {zone.crop} · {zone.areaM2.toLocaleString()} m²</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-ivory p-3">
                <dt className="text-xs text-ink/55">Soil Moisture</dt>
                <dd className="mt-0.5 font-display text-lg font-bold">{zone.moisture}%</dd>
              </div>
              <div className="rounded-xl bg-ivory p-3">
                <dt className="text-xs text-ink/55">Temperature</dt>
                <dd className="mt-0.5 font-display text-lg font-bold">{zone.temperature} °C</dd>
              </div>
              <div className="rounded-xl bg-ivory p-3">
                <dt className="text-xs text-ink/55">Soil pH / EC</dt>
                <dd className="mt-0.5 font-semibold">{zone.ph} · {zone.ec} dS/m</dd>
              </div>
              <div className="rounded-xl bg-ivory p-3">
                <dt className="text-xs text-ink/55">Water (week)</dt>
                <dd className="mt-0.5 font-semibold">{zone.waterUsedL} L</dd>
              </div>
            </dl>
          </div>
          {sensor && (
            <div className="mt-4 border-t border-ink/10 pt-2">
              <SensorCard sensor={sensor} />
            </div>
          )}
        </section>
      </div>

      <div className="mt-5">
        <SoilMoistureChart
          title={`${zone.name} 24-hour moisture analytics`}
          subtitle="Simulated probe curve (%) · shaded 45–65% comfort band"
          data={zone.trend}
        />
      </div>

      <h2 className="mb-3 mt-6 font-display text-lg font-bold">Select a farm zone</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.zones.map((z) => (
          <FieldZoneCard key={z.id} zone={z} selected={z.id === zone.id} onSelect={() => setSelectedId(z.id)} />
        ))}
      </div>
    </>
  )
}
