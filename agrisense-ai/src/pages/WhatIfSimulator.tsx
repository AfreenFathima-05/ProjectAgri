import { useMemo, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import SliderControl from '../components/simulator/SliderControl'
import { simulate } from '../utils/format'

export default function WhatIfSimulator() {
  const [moisture, setMoisture] = useState(35)
  const [temp, setTemp] = useState(30)
  const [humidity, setHumidity] = useState(55)
  const [minutes, setMinutes] = useState(20)
  const r = useMemo(() => simulate(moisture, temp, humidity, minutes), [moisture, temp, humidity, minutes])
  return (
    <>
      <PageHeader title="What-if Simulator" description="Change the conditions and see how soil moisture might respond." />
      <div className="mb-4"><DemoNote>This is a simulation using simple demo rules. It is not a real AI prediction.</DemoNote></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card card-pad space-y-5">
          <h2 className="font-semibold">Conditions</h2>
          <SliderControl label="Soil moisture" unit="%" value={moisture} min={0} max={100} onChange={setMoisture} />
          <SliderControl label="Temperature" unit="°C" value={temp} min={10} max={45} onChange={setTemp} />
          <SliderControl label="Humidity" unit="%" value={humidity} min={10} max={100} onChange={setHumidity} />
          <SliderControl label="Irrigation duration" unit="min" value={minutes} min={0} max={60} onChange={setMinutes} />
        </section>
        <section className="card card-pad">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Simulated result</h2><StatusBadge status="neutral">Simulation</StatusBadge></div>
          <p className="mt-4 label">Soil moisture after irrigation</p>
          <p className="text-4xl font-semibold">{r.projected}%</p>
          <div className="mt-2"><Meter value={r.projected} status={r.status} label="Projected moisture" /></div>
          <p className="mt-1 text-xs text-ink/50">Comfort range 45–65%</p>
          <div className="mt-5 flex flex-wrap items-center gap-3"><StatusBadge status={r.status}>{r.verdict}</StatusBadge></div>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="label">Without irrigation</dt><dd className="font-medium">{r.withoutIrrigation}%</dd></div>
            <div><dt className="label">Water used (estimate)</dt><dd className="font-medium">{r.litres} L</dd></div>
          </dl>
        </section>
      </div>
    </>
  )
}
