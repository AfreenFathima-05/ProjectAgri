import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import soilRootImg from '../assets/soil-cross-section.jpg'
import { simulateWhatIfApi, type WhatIfBackendResult } from '../services/api'
import { simulate } from '../utils/format'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import ChartCard from '../components/ui/ChartCard'
import SliderControl from '../components/simulator/SliderControl'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

const presets = [
  { label: 'Zone A3 (dry)', moisture: 38, temp: 30, humidity: 62, minutes: 22 },
  { label: 'Hot afternoon', moisture: 40, temp: 37, humidity: 35, minutes: 25 },
  { label: 'Cool morning', moisture: 62, temp: 22, humidity: 78, minutes: 0 },
]

export default function WhatIfSimulator() {
  const t = useT()
  const [moisture, setMoisture] = useState(42)
  const [temp, setTemp] = useState(30)
  const [humidity, setHumidity] = useState(60)
  const [minutes, setMinutes] = useState(20)
  const [apiResult, setApiResult] = useState<WhatIfBackendResult | null>(null)
  const [sourceLabel, setSourceLabel] = useState<'API' | 'Local Fallback'>('API')

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      simulateWhatIfApi({ moisture, temperature: temp, humidity, durationMin: minutes })
        .then((res) => {
          if (active) {
            setApiResult(res.data)
            setSourceLabel('API')
          }
        })
        .catch(() => {
          if (active) {
            setApiResult(null)
            setSourceLabel('Local Fallback')
          }
        })
    }, 140)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [moisture, temp, humidity, minutes])

  const localFallback = simulate(moisture, temp, humidity, minutes)
  const projected = apiResult ? apiResult.outcomes.projectedMoisture : localFallback.projected
  const withoutIrrigation = apiResult ? apiResult.outcomes.withoutIrrigationMoisture : localFallback.withoutIrrigation
  const litres = apiResult ? apiResult.outcomes.estimatedWaterL : localFallback.litres
  const status = apiResult ? apiResult.outcomes.status : localFallback.status
  const recommendedAction = apiResult ? apiResult.outcomes.recommendedAction : localFallback.recommendedAction
  const stressLevel = apiResult
    ? apiResult.outcomes.stressIndicator
    : projected < 40 ? 'High Stress Risk' : projected < 45 ? 'Mild Stress' : projected > 72 ? 'Waterlogging Risk' : 'Low Crop Stress'

  const actionStatus = recommendedAction === 'Irrigate' ? 'info' : recommendedAction === 'Hold' ? 'good' : 'warning'
  const stressStatus = projected < 40 ? 'critical' : projected < 45 || projected > 72 ? 'warning' : 'good'

  const chartData = [
    { scenario: 'Current', moisture },
    { scenario: 'No Irrigation', moisture: withoutIrrigation },
    { scenario: 'After Simulation', moisture: projected },
  ]

  return (
    <>
      <PageHeader title={t.pages.simulatorTitle} description={t.pages.simulatorDesc} />

      <PageVisualBanner
        imageSrc={soilRootImg}
        imageAlt="Moist agricultural soil and plant root system"
        badge={sourceLabel === 'API' ? 'Connected to POST /api/simulator/what-if' : 'Offline Fallback Rules'}
        title="Test Irrigation & Weather Scenarios Safely"
        subtitle="Explore how ambient heat, humidity, and drip duration affect root-zone moisture before scheduling a cycle."
      />

      <div className="mb-5"><DemoNote>Calculations run on backend POST /api/simulator/what-if using deterministic rule formulas—separate from live sensors.</DemoNote></div>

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
              <StatusBadge status={actionStatus}>Rule: {recommendedAction}</StatusBadge>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-ivory p-3.5">
              <p className="text-xs text-ink/55">Projected Moisture</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-forest">{projected}%</p>
            </div>
            <div className="rounded-xl bg-ivory p-3.5">
              <p className="text-xs text-ink/55">Without Irrigation</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">{withoutIrrigation}%</p>
            </div>
            <div className="rounded-xl bg-ivory p-3.5">
              <p className="text-xs text-ink/55">Estimated Water</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">{litres} L</p>
            </div>
          </div>

          <div className="mt-4">
            <Meter value={projected} status={status} label="Projected soil moisture" />
          </div>

          <div className="mt-5">
            <ChartCard title="Moisture Comparison (%)" subtitle={`Source: ${sourceLabel}`}>
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid stroke="#13221914" vertical={false} />
                  <XAxis dataKey="scenario" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={12} width={32} />
                  <Tooltip />
                  <Bar dataKey="moisture" name="Soil Moisture %" fill="#1B6B3A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>
      </div>
    </>
  )
}
