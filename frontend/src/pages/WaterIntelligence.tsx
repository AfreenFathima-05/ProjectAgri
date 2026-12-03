import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CheckCircle2, Droplets, Gauge, PiggyBank, Waves } from 'lucide-react'
import { getWaterHistory } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { fmtL } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import WaterUsageChart from '../components/charts/WaterUsageChart'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'

const conservationTips = [
  'Schedule drip cycles before 07:30 AM to reduce midday evaporation by ~18% (demo estimate).',
  'Hold Zone B1 and B2 irrigation while moisture stays above 65% VWC.',
  'Use short 15–20 min pulse cycles in sandy-loam Zone A3 to avoid deep percolation loss.',
]

export default function WaterIntelligence() {
  const { data, loading } = useAsync(getWaterHistory)
  if (loading || !data) return <LoadingState />
  const total = data.daily.reduce((a, d) => a + d.used, 0)

  return (
    <>
      <PageHeader title="Water Intelligence" description="Water consumption analytics, irrigation efficiency metrics, and conservation recommendations." />
      <div className="mb-5"><DemoNote>All water volumes, baseline comparisons, and saving estimates are simulated demo values.</DemoNote></div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Used this week" value={fmtL(total)} icon={Waves} hint="Simulated total" />
        <StatCard label="Efficiency score" value={data.efficiencyScore} unit="%" icon={Gauge} status="good" badge="High" hint="Drip precision vs flood" />
        <StatCard label="Irrigation events" value={data.history.length} icon={Droplets} hint="Recent cycles" />
        <StatCard label="Estimated saving" value={data.savedPercent} unit="%" icon={PiggyBank} status="good" badge={`≈ ${fmtL(data.savedLitres)}`} hint="vs fixed timer baseline" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <WaterUsageChart title="Daily water usage vs baseline" subtitle="Simulated litres per day" data={data.daily} showBaseline />
        <ChartCard title="Water usage by zone" subtitle="Simulated weekly litres across zones">
          <ResponsiveContainer>
            <BarChart data={data.byZone} layout="vertical">
              <CartesianGrid stroke="#17251E1A" horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis type="category" dataKey="zone" tickLine={false} axisLine={false} fontSize={12} width={65} />
              <Tooltip />
              <Bar dataKey="litres" name="Litres" fill="#A7BA91" radius={[0, 6, 6, 0]} />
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
                {data.history.map((h) => (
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
            {conservationTips.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5 text-sm text-ink/75">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-forest" />
                {tip}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
