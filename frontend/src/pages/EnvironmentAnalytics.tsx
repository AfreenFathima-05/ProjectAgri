import { CloudRain, Droplets, Sun, Thermometer } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getEnvironmentData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'

export default function EnvironmentAnalytics() {
  const { data, loading } = useAsync(getEnvironmentData)
  if (loading || !data) return <LoadingState />

  const peakTemp = Math.max(...data.map((d) => d.temp))
  const avgRh = Math.round(data.reduce((s, d) => s + d.humidity, 0) / data.length)
  const peakLux = Math.max(...data.map((d) => d.lightLux))
  const totalRain = data.reduce((s, d) => s + d.rainfallMm, 0).toFixed(1)

  return (
    <>
      <PageHeader title="Environment Analytics" description="Track ambient temperature, relative humidity, solar light intensity, and microclimate rainfall." />
      <div className="mb-5"><DemoNote>Environmental time-series are simulated microclimate station readings.</DemoNote></div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Peak Temperature" value={peakTemp} unit="°C" icon={Thermometer} status="warning" badge="Afternoon" hint="Optimal < 32 °C" />
        <StatCard label="Average Humidity" value={avgRh} unit="%" icon={Droplets} status="good" badge="Balanced" hint="24h mean RH" />
        <StatCard label="Peak Light Intensity" value={peakLux.toLocaleString()} unit="lux" icon={Sun} status="good" badge="Strong PAR" hint="Midday canopy sun" />
        <StatCard label="Rainfall Today" value={totalRain} unit="mm" icon={CloudRain} status="info" badge="Light trace" hint="Evening condensation" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Temperature & Humidity Cycle" subtitle="Simulated hourly microclimate">
          <ResponsiveContainer>
            <AreaChart data={data}>
              <CartesianGrid stroke="#17251E1A" vertical={false} />
              <XAxis dataKey="time" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={34} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="humidity" name="Humidity %" stroke="#123C2D" fill="#A7BA91" fillOpacity={0.35} />
              <Area type="monotone" dataKey="temp" name="Temp °C" stroke="#B7791F" fill="#C5DD83" fillOpacity={0.25} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Solar Light Intensity (Lux)" subtitle="Photosynthetic radiation curve (demo)">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid stroke="#17251E1A" vertical={false} />
              <XAxis dataKey="time" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={45} />
              <Tooltip />
              <Bar dataKey="lightLux" name="Light (lux)" fill="#173B2F" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}
