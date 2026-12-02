import { useState } from 'react'
import { getFieldData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { moistureStatus } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'
import FieldMap from '../components/field/FieldMap'
import FieldZoneCard from '../components/field/FieldZoneCard'
import SensorCard from '../components/dashboard/SensorCard'

export default function DigitalField() {
  const { data, loading } = useAsync(getFieldData)
  const [selectedId, setSelectedId] = useState('z1')
  if (loading || !data) return <LoadingState />
  const zone = data.zones.find((z) => z.id === selectedId) ?? data.zones[0]
  const sensor = data.sensors.find((s) => s.id === zone.sensorId)
  const s = moistureStatus(zone.moisture)
  return (
    <>
      <PageHeader title="Digital Field" description="A simplified illustration of your field. Select a zone to see its readings." />
      <div className="mb-4"><DemoNote>This is an illustrative layout with demo readings, not a survey or live map.</DemoNote></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card card-pad lg:col-span-2">
          <FieldMap zones={data.zones} selectedId={zone.id} onSelect={setSelectedId} />
          <p className="mt-3 text-xs text-ink/50">Green lines are crop rows. Circles are sensor markers, coloured by soil moisture status.</p>
        </div>
        <section className="card card-pad">
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{zone.name}</h2><StatusBadge status={s}>{s === 'good' ? 'In range' : s === 'info' ? 'Wet' : 'Dry'}</StatusBadge></div>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="label">Crop</dt><dd className="font-medium">{zone.crop}</dd></div>
            <div><dt className="label">Area</dt><dd className="font-medium">{zone.areaM2} m²</dd></div>
            <div><dt className="label">Soil moisture</dt><dd className="font-medium">{zone.moisture}%</dd></div>
            <div><dt className="label">Temperature</dt><dd className="font-medium">{zone.temperature} °C</dd></div>
            <div><dt className="label">Water used (week)</dt><dd className="font-medium">{zone.waterUsedL} L</dd></div>
          </dl>
          {sensor && <div className="mt-4 border-t border-ink/10 pt-2"><SensorCard sensor={sensor} /></div>}
        </section>
      </div>
      <h2 className="mb-3 mt-6 font-semibold">Soil moisture by zone</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.zones.map((z) => <FieldZoneCard key={z.id} zone={z} selected={z.id === zone.id} onSelect={() => setSelectedId(z.id)} />)}
      </div>
    </>
  )
}
