import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import ChartCard from '../components/ui/ChartCard'
import SliderControl from '../components/simulator/SliderControl'
import { simulate } from '../utils/format'

const presets = [
  { label: 'Zone A3 (dry)', moisture: 38, temp: 30, humidity: 62, minutes: 22 },
  { label: 'Hot afternoon', moisture: 40, temp: 37, humidity: 35, minutes: 25 },
  { label: 'Cool morning', moisture: 62, temp: 22, humidity: 78, minutes: 0 },
]

export default function WhatIfSimulator() {
  const [moisture, setMoisture] = useState(42)
  const [temp, setTemp] = useState(30)
  const [humidity, setHumidity] = useState(60)
  const [minutes, setMinutes] = useState(20)

  const r = useMemo(() => simulate(moisture, temp, humidity, minutes), [moisture, temp, humidity, minutes])
  const actionStatus = r.recommendedAction === 'Irrigate' ? 'info' : r.recommendedAction === 'Hold' ? 'good' : 'warning'
  const stressLevel = r.projected < 40 ? 'High Stress Risk' : r.projected < 45 ? 'Mild Stress' : r.projected > 72 ? 'Waterlogging Risk' : 'Low Crop Stress'
  const stressStatus = r.projected < 40 ? 'critical' : r.projected < 45 || r.projected > 72 ? 'warning' : 'good'

  const chartData = [
    { scenario: 'Current', moisture },
    { scenario: 'No Irrigation', moisture: r.withoutIrrigation },
    { scenario: 'After Simulation', moisture: r.projected },
  ]

  return (
    <>
      <PageHeader title="What-if Simulator" description="Adjust field parameters to preview JavaScript-calculated moisture trajectories, water volume, and crop stress." />
      <div className="mb-5"><DemoNote>Calculations use simplified frontend rules for demonstration—not a physical hydrological or ML model.</DemoNote></div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink/60">Quick presets:</span>
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            className="btn py-1.5 text-xs"
            onClick={() => { setMoisture(p.moisture); setTemp(p.temp); setHumidity(p.humidity); setMinutes(p.minutes) }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="card card-pad space-y-5 lg:col-span-5">
          <h2 className="font-display text-lg font-bold">Simulation Parameters</h2>
          <SliderControl label="Initial Soil Moisture" unit="%" value={moisture} min={10} max={90} onChange={setMoisture} />
          <SliderControl label="Ambient Temperature" unit="°C" value={temp} min={12} max={45} onChange={setTemp} />
          <SliderControl label="Relative Humidity" unit="%" value={humidity} min={15} max={95} onChange={setHumidity} />
          <SliderControl label="Irrigation Duration" unit="min" value={minutes} min={0} max={60} onChange={setMinutes} />
        </section>

        <section className="card card-pad lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Simulated Outcome</h2>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={stressStatus}>{stressLevel}</StatusBadge>
              <StatusBadge status={actionStatus}>Rule: {r.recommendedAction}</StatusBadge>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-ivory p-3.5">
              <p className="text-xs text-ink/55">Projected Moisture</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-forest">{r.projected}%</p>
            </div>
            <div className="rounded-xl bg-ivory p-3.5">
              <p className="text-xs text-ink/55">Without Irrigation</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">{r.withoutIrrigation}%</p>
            </div>
            <div className="rounded-xl bg-ivory p-3.5">
              <p className="text-xs text-ink/55">Estimated Water</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">{r.litres} L</p>
            </div>
          </div>

          <div className="mt-4">
            <Meter value={r.projected} status={r.status} label="Projected soil moisture" />
            <p className="mt-2 text-sm text-ink/75">{r.reason}</p>
          </div>

          <div className="mt-5">
            <ChartCard title="Moisture Comparison (%)" subtitle="Simulated change across scenarios">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid stroke="#17251E1A" vertical={false} />
                  <XAxis dataKey="scenario" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={12} width={32} />
                  <Tooltip />
                  <Bar dataKey="moisture" name="Soil Moisture %" fill="#123C2D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>
      </div>
    </>
  )
}
