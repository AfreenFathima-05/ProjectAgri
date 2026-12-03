import { Link } from 'react-router-dom'
import { Activity, Cpu, Droplets, Gauge, Map, Play, ScanSearch, Sprout, Thermometer, Waves } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getDashboardData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { fmtL, moistureStatus } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'
import SensorCard from '../components/dashboard/SensorCard'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'
import SoilMoistureChart from '../components/charts/SoilMoistureChart'
import WaterUsageChart from '../components/charts/WaterUsageChart'
import IrrigationDecisionCard from '../components/irrigation/IrrigationDecisionCard'

export default function Dashboard() {
  const { data, loading } = useAsync(getDashboardData)
  const { settings, notifications, demoIrrigationActive, setDemoIrrigationActive, pushToast } = useAppContext()

  if (loading || !data) return <LoadingState />

  const s = moistureStatus(data.avgMoisture)
  const healthy = data.sensors.filter((x) => x.status === 'good').length
  const sensorActivityData = data.sensors.map((node) => ({
    name: node.name.split(' ').slice(-1)[0],
    signal: node.signal,
    battery: node.battery,
  }))

  return (
    <>
      <PageHeader
        title={settings.farmName}
        description={`${settings.primaryCrop} · ${settings.farmAreaHa} ha · Simulated irrigation status: ${demoIrrigationActive ? 'Running (Demo)' : data.irrigationStatus}`}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDemoIrrigationActive(!demoIrrigationActive)
                pushToast(demoIrrigationActive ? 'Demo irrigation cycle paused' : 'Demo irrigation cycle started')
              }}
              className="btn-primary text-xs"
            >
              <Play size={14} /> {demoIrrigationActive ? 'Pause Demo Pulse' : 'Start Demo Pulse'}
            </button>
            <Link to="/dashboard/digital-field" className="btn text-xs">
              <Map size={14} /> Open 3D Field
            </Link>
          </div>
        }
      />

      <div className="mb-5">
        <DemoNote>All readings, Edge AI metrics, alerts, and valve controls on this dashboard are simulated demonstration values.</DemoNote>
      </div>

      {/* Primary KPI Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Soil Moisture" value={data.avgMoisture} unit="%" icon={Droplets} status={s} badge="Demo avg" hint="Comfort range 45–65%" />
        <StatCard label="Temperature" value={data.temperature} unit="°C" icon={Thermometer} status="good" badge="Optimal" hint="Canopy ambient reading" />
        <StatCard label="Humidity" value={data.humidity} unit="%" icon={Gauge} status="good" badge="Balanced" hint="Microclimate RH" />
        <StatCard label="Crop Health" value={data.cropHealthScore} unit="/100" icon={Sprout} status="good" badge="Healthy" hint="Simulated AI index" />
      </div>

      {/* Farm & Operational Summary Strip */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">Total Farm Area</p>
            <p className="mt-0.5 font-display text-lg font-bold">{settings.farmAreaHa} ha (6 zones)</p>
          </div>
          <Map size={18} className="text-forest" />
        </div>
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">Active IoT Sensors</p>
            <p className="mt-0.5 font-display text-lg font-bold">{healthy} / {data.sensors.length} optimal</p>
          </div>
          <Cpu size={18} className="text-forest" />
        </div>
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">Water Usage Today</p>
            <p className="mt-0.5 font-display text-lg font-bold">{fmtL(data.waterTodayL)}</p>
          </div>
          <Waves size={18} className="text-forest" />
        </div>
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">Irrigation Status (Demo)</p>
            <p className="mt-0.5 font-display text-lg font-bold">{demoIrrigationActive ? 'Zone A3 Active' : 'Scheduled'}</p>
          </div>
          <StatusBadge status={demoIrrigationActive ? 'info' : 'good'}>{demoIrrigationActive ? 'Running' : 'Ready'}</StatusBadge>
        </div>
      </div>

      {/* Moisture Trend + AI Decision */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <SoilMoistureChart
          className="lg:col-span-2"
          title="Soil moisture trend"
          subtitle="Simulated 24-hour field average (%) · shaded 45–65% comfort band"
          data={data.trend}
        />
        <IrrigationDecisionCard decision={data.latestDecision} />
      </div>

      {/* Edge AI Gateway + Quick Actions */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EdgeAiCard node={data.edgeNode} />
        </div>
        <section className="card card-pad flex flex-col justify-between">
          <div>
            <h2 className="font-display font-bold">Quick actions</h2>
            <p className="mt-1 text-xs text-ink/55">Jump directly to interactive tools</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link to="/dashboard/disease-detection" className="btn justify-start px-3 py-2 text-xs"><ScanSearch size={14} className="text-forest" /> Leaf Scan</Link>
            <Link to="/dashboard/what-if-simulator" className="btn justify-start px-3 py-2 text-xs"><Activity size={14} className="text-forest" /> Simulator</Link>
            <Link to="/dashboard/soil-monitoring" className="btn justify-start px-3 py-2 text-xs"><Droplets size={14} className="text-forest" /> 3D Soil</Link>
            <Link to="/dashboard/farmer-advisory" className="btn justify-start px-3 py-2 text-xs"><Sprout size={14} className="text-forest" /> Advisory</Link>
          </div>
        </section>
      </div>

      {/* Water Usage + Sensor Activity + Alerts */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <WaterUsageChart title="Water consumption" subtitle="Simulated daily usage vs baseline (L)" data={data.water} showBaseline />
        <ChartCard title="Sensor signal & battery" subtitle="Simulated IoT node link quality (%)">
          <ResponsiveContainer>
            <BarChart data={sensorActivityData}>
              <CartesianGrid stroke="#17251E1A" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} width={32} />
              <Tooltip />
              <Bar dataKey="signal" name="Signal %" fill="#123C2D" radius={[4, 4, 0, 0]} />
              <Bar dataKey="battery" name="Battery %" fill="#A7BA91" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <section className="card card-pad">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold">Recent alerts</h2>
            <Link to="/dashboard/notifications" className="text-xs font-semibold text-forest hover:underline">View all</Link>
          </div>
          <ul className="mt-3 space-y-2.5">
            {notifications.slice(0, 3).map((n) => (
              <li key={n.id} className="rounded-xl bg-ivory p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-ink">{n.title}</p>
                  <StatusBadge status={n.status}>{n.category}</StatusBadge>
                </div>
                <p className="mt-1 text-[11px] text-ink/60">{n.message}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* IoT Node Health List */}
      <section className="card card-pad mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold">Active IoT sensor fleet (Simulated)</h2>
            <p className="text-xs text-ink/55">{healthy} of {data.sensors.length} field devices operating nominally</p>
          </div>
          <Link to="/dashboard/devices" className="btn text-xs">Manage Devices</Link>
        </div>
        <div className="mt-2 grid gap-x-6 divide-y divide-ink/10 md:grid-cols-2 md:divide-y-0">
          {data.sensors.slice(0, 6).map((x) => (
            <div key={x.id} className="border-b border-ink/10 last:border-b-0">
              <SensorCard sensor={x} />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
