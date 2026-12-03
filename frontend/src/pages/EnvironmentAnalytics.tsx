import { CloudRain, Droplets, Sun, Thermometer } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import environmentFieldImg from '../assets/environment-weather-field.jpg'
import { getEnvironmentData, getReadingsApi } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

export default function EnvironmentAnalytics() {
  const { isBackendSession } = useAppContext()
  const t = useT()

  const { data, loading } = useAsync(async () => {
    if (!isBackendSession) {
      return getEnvironmentData()
    }
    const res = await getReadingsApi({ limit: 24 })
    return res.data
      .slice()
      .reverse()
      .map((r) => ({
        time: new Date(r.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        temp: r.temperature,
        humidity: r.humidity,
        lightLux: r.lightLux || 0,
        rainfallMm: r.rainfallMm || 0,
      }))
  }, [isBackendSession])

  if (loading || !data) return <LoadingState />

  const peakTemp = data.length ? Math.max(...data.map((d) => d.temp)) : 0
  const avgRh = data.length ? Math.round(data.reduce((s, d) => s + d.humidity, 0) / data.length) : 0
  const peakLux = data.length ? Math.max(...data.map((d) => d.lightLux)) : 0
  const totalRain = data.reduce((s, d) => s + d.rainfallMm, 0).toFixed(1)

  return (
    <>
      <PageHeader title={t.pages.envTitle} description={t.pages.envDesc} />

      <PageVisualBanner
        imageSrc={environmentFieldImg}
        imageAlt="Sunlit agricultural crop rows under morning clouds"
        badge={isBackendSession ? 'MongoDB Sensor Readings' : 'Microclimate Station · Demo'}
        title="Field Weather & Canopy Microclimate"
        subtitle="Tracking ambient temperature, relative humidity, solar irradiance, and rainfall traces."
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Environmental charts below aggregate temperature, humidity, light, and rainfall stored in MongoDB (/api/readings).'
            : 'Guest preview mode. Sign in to view environmental series from MongoDB sensor readings.'}
        </DemoNote>
      </div>

      {data.length === 0 ? (
        <EmptyState title="No environmental readings recorded yet" text="Log a reading in Soil Monitoring to populate temperature, humidity, and light analytics." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Peak Temperature" value={peakTemp} unit="°C" icon={Thermometer} status="warning" badge="Max" hint="Optimal < 32 °C" />
            <StatCard label="Average Humidity" value={avgRh} unit="%" icon={Droplets} status="good" badge="Mean" hint="Relative humidity" />
            <StatCard label="Peak Light Intensity" value={peakLux.toLocaleString()} unit="lux" icon={Sun} status="good" badge="PAR" hint="Canopy irradiance" />
            <StatCard label="Rainfall Logged" value={totalRain} unit="mm" icon={CloudRain} status="info" badge="Total" hint="Cumulative trace" />
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <ChartCard title="Temperature & Humidity Cycle" subtitle={isBackendSession ? 'MongoDB reading timeline' : 'Simulated hourly microclimate'}>
              <ResponsiveContainer>
                <AreaChart data={data}>
                  <CartesianGrid stroke="#13221914" vertical={false} />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} width={34} />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="humidity" name="Humidity %" stroke="#1B6B3A" fill="#86B896" fillOpacity={0.35} />
                  <Area type="monotone" dataKey="temp" name="Temp °C" stroke="#B7791F" fill="#A3E635" fillOpacity={0.25} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Solar Light Intensity (Lux)" subtitle={isBackendSession ? 'MongoDB irradiance log' : 'Photosynthetic radiation curve (demo)'}>
              <ResponsiveContainer>
                <BarChart data={data}>
                  <CartesianGrid stroke="#13221914" vertical={false} />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} width={45} />
                  <Tooltip />
                  <Bar dataKey="lightLux" name="Light (lux)" fill="#1B6B3A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </>
  )
}
