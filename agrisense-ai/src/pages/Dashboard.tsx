import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Droplets, Gauge, Thermometer, Waves } from 'lucide-react'
import { getDashboardData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { fmtL, moistureStatus } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import SensorCard from '../components/dashboard/SensorCard'
import IrrigationDecisionCard from '../components/irrigation/IrrigationDecisionCard'
import DecisionHistory from '../components/irrigation/DecisionHistory'

export default function Dashboard() {
  const { data, loading } = useAsync(getDashboardData)
  if (loading || !data) return <LoadingState />
  const s = moistureStatus(data.avgMoisture)
  const healthy = data.sensors.filter((x) => x.status === 'good').length
  return (
    <>
      <PageHeader title={data.fieldName} description={`${data.cropName} · ${data.areaHa} ha · Irrigation status: ${data.irrigationStatus}`} />
      <div className="mb-4"><DemoNote>All readings on this page are demo values, not real sensor data.</DemoNote></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Soil moisture" value={data.avgMoisture} unit="%" icon={Droplets} status={s} badge="Below range" hint="Target 45–65%" />
        <StatCard label="Temperature" value={data.temperature} unit="°C" icon={Thermometer} hint="Warm afternoon" />
        <StatCard label="Humidity" value={data.humidity} unit="%" icon={Gauge} hint="Moderate" />
        <StatCard label="Water used today" value={fmtL(data.waterTodayL)} icon={Waves} hint={`${fmtL(data.waterWeekL)} this week`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title="Soil moisture today" subtitle="Demo values, field average (%)">
          <ResponsiveContainer>
            <AreaChart data={data.trend}>
              <defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1F5A38" stopOpacity={0.25} /><stop offset="100%" stopColor="#1F5A38" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#1C24201A" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis domain={[20, 70]} tickLine={false} axisLine={false} fontSize={12} width={32} />
              <Tooltip />
              <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#1F5A38" strokeWidth={2} fill="url(#m)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
        <IrrigationDecisionCard decision={data.latestDecision} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Water usage this week" subtitle="Demo values (litres)">
          <ResponsiveContainer>
            <BarChart data={data.water}>
              <CartesianGrid stroke="#1C24201A" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={40} />
              <Tooltip />
              <Bar dataKey="used" name="Used (L)" fill="#1F5A38" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <section className="card card-pad"><h2 className="font-semibold">Recent decisions</h2><DecisionHistory decisions={data.decisions.slice(0, 4)} /></section>
        <section className="card card-pad">
          <h2 className="font-semibold">Sensor health</h2>
          <p className="text-xs text-ink/50">{healthy} of {data.sensors.length} sensors healthy</p>
          <div className="divide-y divide-ink/10">{data.sensors.slice(0, 4).map((x) => <SensorCard key={x.id} sensor={x} />)}</div>
        </section>
      </div>
    </>
  )
}
