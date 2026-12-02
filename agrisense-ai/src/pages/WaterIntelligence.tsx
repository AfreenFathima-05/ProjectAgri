import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Droplets, PiggyBank, Waves } from 'lucide-react'
import { getWaterHistory } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { fmtL } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'

export default function WaterIntelligence() {
  const { data, loading } = useAsync(getWaterHistory)
  if (loading || !data) return <LoadingState />
  const total = data.daily.reduce((a, d) => a + d.used, 0)
  return (
    <>
      <PageHeader title="Water Intelligence" description="Track how much water the field uses and where it goes." />
      <div className="mb-4"><DemoNote>All figures and savings are demo estimates, not measured values.</DemoNote></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Used this week" value={fmtL(total)} icon={Waves} hint="Demo value" />
        <StatCard label="Irrigation events" value={data.history.length} icon={Droplets} hint="Last 4 days" />
        <StatCard label="Estimated saving" value={data.savedPercent} unit="%" icon={PiggyBank} hint={`≈ ${fmtL(data.savedLitres)} vs. fixed schedule (demo estimate)`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Daily water usage" subtitle="Demo values vs. a fixed-schedule baseline (litres)">
          <ResponsiveContainer>
            <BarChart data={data.daily}>
              <CartesianGrid stroke="#1C24201A" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={40} />
              <Tooltip /><Legend />
              <Bar dataKey="baseline" name="Baseline" fill="#DCE5D8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="used" name="Used" fill="#1F5A38" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Water usage by zone" subtitle="Demo values this week (litres)">
          <ResponsiveContainer>
            <BarChart data={data.byZone} layout="vertical">
              <CartesianGrid stroke="#1C24201A" horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis type="category" dataKey="zone" tickLine={false} axisLine={false} fontSize={12} width={60} />
              <Tooltip />
              <Bar dataKey="litres" name="Litres" fill="#A8D81F" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <section className="card card-pad mt-4">
        <h2 className="mb-2 font-semibold">Irrigation history</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-ink/50"><tr><th className="py-2 font-medium">When</th><th className="font-medium">Zone</th><th className="font-medium">Duration</th><th className="font-medium">Water</th></tr></thead>
            <tbody className="divide-y divide-ink/10">
              {data.history.map((h) => <tr key={h.id}><td className="py-2.5">{h.date}</td><td>{h.zone}</td><td>{h.durationMin} min</td><td>{fmtL(h.litres)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
