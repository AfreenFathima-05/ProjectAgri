import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CheckCircle2, Droplets, Gauge, PiggyBank, Plus, Waves } from 'lucide-react'
import aerialFieldImg from '../assets/digital-field-aerial.jpg'
import { getFarmsApi, getWaterHistory, getWaterIntelligenceApi, logWaterUsageApi } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { fmtL } from '../utils/format'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import WaterUsageChart from '../components/charts/WaterUsageChart'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

const fallbackTips = [
  'Schedule drip cycles before 07:30 AM to reduce midday evaporation.',
  'Hold irrigation on zones already above 65% VWC.',
  'Use short pulse cycles in sandy-loam rows to avoid percolation loss.',
]

export default function WaterIntelligence() {
  const { isBackendSession, pushToast } = useAppContext()
  const t = useT()
  const [zone, setZone] = useState('Zone A3')
  const [litres, setLitres] = useState(210)
  const [durationMin, setDurationMin] = useState(20)

  const { data, loading, reload } = useAsync(async () => {
    if (!isBackendSession) {
      const demo = await getWaterHistory()
      return {
        mode: 'guest' as const,
        farms: [] as { _id: string; name: string }[],
        water: demo,
        insights: fallbackTips,
      }
    }
    const [wRes, farmsRes] = await Promise.all([getWaterIntelligenceApi(), getFarmsApi()])
    const d = wRes.data
    return {
      mode: 'live' as const,
      farms: farmsRes.data.map((f) => ({ _id: f._id, name: f.name })),
      water: {
        daily: d.daily,
        byZone: d.byZone,
        savedPercent: d.savedPercent,
        savedLitres: d.savedLitres,
        efficiencyScore: d.efficiencyScore,
        history: d.history.map((h) => ({
          id: h._id,
          date: new Date(h.recordedAt).toLocaleString(),
          zone: h.zone,
          durationMin: h.durationMin,
          litres: h.litres,
          mode: h.mode,
        })),
      },
      insights: d.insights,
    }
  }, [isBackendSession])

  if (loading || !data) return <LoadingState />

  const w = data.water
  const total = w.daily.reduce((a, d) => a + d.used, 0)

  const handleLogWater = async (e: React.FormEvent) => {
    e.preventDefault()
    const farmId = data.farms[0]?._id
    if (!farmId) {
      pushToast('Create a farm in Digital Field first', 'warning')
      return
    }
    try {
      await logWaterUsageApi({ farm: farmId, zone, litres: Number(litres), durationMin: Number(durationMin), mode: 'Manual Demo' })
      pushToast(`Logged ${litres} L for ${zone} to MongoDB`)
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to log water usage', 'warning')
    }
  }

  return (
    <>
      <PageHeader title={t.pages.waterTitle} description={t.pages.waterDesc} />

      <PageVisualBanner
        imageSrc={aerialFieldImg}
        imageAlt="Aerial view of irrigated agricultural zones"
        badge={isBackendSession ? 'MongoDB Water Analytics' : 'Water Conservation · Demo Estimates'}
        title={`${w.savedPercent}% Estimated Water Saved`}
        subtitle={`Zone-targeted schedules saved ≈ ${fmtL(w.savedLitres)} compared to a fixed-timer baseline.`}
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Water usage logs and baseline savings are aggregated from MongoDB (/api/water).'
            : 'Guest preview mode. Sign in to record and aggregate water logs in MongoDB.'}
        </DemoNote>
      </div>

      {isBackendSession && (
        <form onSubmit={handleLogWater} className="card card-pad mb-5">
          <h2 className="mb-3 font-display text-base font-bold">Log Water Usage Event (POST /api/water)</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <input required value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Zone name" className="input-field py-2 text-xs" />
            <input required type="number" min={1} value={litres} onChange={(e) => setLitres(Number(e.target.value))} placeholder="Litres" className="input-field py-2 text-xs" />
            <input required type="number" min={1} value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} placeholder="Duration (min)" className="input-field py-2 text-xs" />
            <button type="submit" disabled={data.farms.length === 0} className="btn-primary py-2 text-xs disabled:opacity-50"><Plus size={14} /> Log Usage</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total water logged" value={fmtL(total)} icon={Waves} hint={isBackendSession ? 'MongoDB aggregate' : 'Simulated total'} />
        <StatCard label="Efficiency score" value={w.efficiencyScore} unit="%" icon={Gauge} status="good" badge="Drip" hint="vs flood baseline" />
        <StatCard label="Irrigation events" value={w.history.length} icon={Droplets} hint="Recorded cycles" />
        <StatCard label="Estimated saving" value={w.savedPercent} unit="%" icon={PiggyBank} status="good" badge={`≈ ${fmtL(w.savedLitres)}`} hint="vs baseline" />
      </div>

      {w.history.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="No water usage records yet" text="Log a water event above or run a simulated irrigation command to record consumption." />
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <WaterUsageChart title="Daily water usage vs baseline" subtitle="Litres per day" data={w.daily} showBaseline />
            <ChartCard title="Water usage by zone" subtitle="Total litres across zones">
              <ResponsiveContainer>
                <BarChart data={w.byZone} layout="vertical">
                  <CartesianGrid stroke="#13221914" horizontal={false} />
                  <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis type="category" dataKey="zone" tickLine={false} axisLine={false} fontSize={12} width={65} />
                  <Tooltip />
                  <Bar dataKey="litres" name="Litres" fill="#86B896" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <section className="card card-pad lg:col-span-2">
              <h2 className="mb-3 font-display text-lg font-bold">Irrigation Water Log</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-ink/10 text-xs text-ink/55">
                    <tr><th className="py-2 font-semibold">When</th><th className="font-semibold">Zone</th><th className="font-semibold">Mode</th><th className="font-semibold">Duration</th><th className="font-semibold">Water</th></tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {w.history.map((h) => (
                      <tr key={h.id}>
                        <td className="py-2.5">{h.date}</td>
                        <td className="font-medium">{h.zone}</td>
                        <td><StatusBadge status={h.mode.startsWith('Auto') ? 'good' : 'info'}>{h.mode}</StatusBadge></td>
                        <td>{h.durationMin} min</td>
                        <td className="font-semibold">{fmtL(h.litres)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card card-pad">
              <h2 className="font-display text-lg font-bold">Conservation Insights</h2>
              <ul className="mt-3 space-y-3">
                {data.insights.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5 text-sm text-ink/75">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-forest" />
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  )
}
