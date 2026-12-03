import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Cpu, Database, Droplets, Gauge, Map, Play, RefreshCw, ScanSearch, Sprout, Thermometer, Waves } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import heroSmartFarmImg from '../assets/hero-smart-farm.jpg'
import { edgeNode } from '../data/mockData'
import {
  getDashboardData,
  getDashboardSummaryApi,
  getWaterIntelligenceApi,
  initializeStarterFarmInDb,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { fmtL, moistureStatus } from '../utils/format'
import { useT } from '../utils/i18n'
import type { Decision, Sensor } from '../types'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import PageVisualBanner from '../components/visuals/PageVisualBanner'
import SensorCard from '../components/dashboard/SensorCard'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'
import SoilMoistureChart from '../components/charts/SoilMoistureChart'
import WaterUsageChart from '../components/charts/WaterUsageChart'
import IrrigationDecisionCard from '../components/irrigation/IrrigationDecisionCard'

export default function Dashboard() {
  const { settings, notifications, demoIrrigationActive, setDemoIrrigationActive, pushToast, isBackendSession, refreshNotifications } = useAppContext()
  const t = useT()
  const [seeding, setSeeding] = useState(false)

  const { data, loading, error, reload } = useAsync(async () => {
    if (!isBackendSession) {
      const demo = await getDashboardData()
      return { mode: 'guest' as const, demo, live: null, waterDaily: demo.water }
    }
    const [dashRes, waterRes] = await Promise.all([getDashboardSummaryApi(), getWaterIntelligenceApi()])
    return {
      mode: 'live' as const,
      demo: null,
      live: dashRes.data,
      waterDaily: waterRes.data.daily,
    }
  }, [isBackendSession])

  const handleSeedFarm = async () => {
    setSeeding(true)
    try {
      await initializeStarterFarmInDb(settings.farmName, settings.farmLocation)
      await refreshNotifications()
      pushToast('Starter farm, 4 zones, 4 sensors, and readings saved to MongoDB')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to initialize starter farm', 'warning')
    } finally {
      setSeeding(false)
    }
  }

  if (loading) return <LoadingState label={isBackendSession ? 'Loading live MongoDB dashboard…' : 'Loading demo preview…'} />

  if (error || !data) {
    return (
      <div className="space-y-4">
        <PageHeader title={t.pages.dashboardTitle} description="Unable to reach backend dashboard endpoint." />
        <div className="card card-pad border-clay/30 bg-clay/5">
          <p className="text-sm font-semibold text-clay">{error || 'Dashboard failed to load.'}</p>
          <button type="button" onClick={reload} className="btn mt-3 text-xs"><RefreshCw size={14} /> Retry</button>
        </div>
      </div>
    )
  }

  // Unified normalized view model (live MongoDB when signed in, demo preview when guest)
  const isLive = data.mode === 'live' && data.live !== null
  const avgMoisture = isLive ? (data.live!.avgMoisture ?? 0) : data.demo!.avgMoisture
  const temperature = isLive ? (data.live!.temperature ?? 0) : data.demo!.temperature
  const humidity = isLive ? (data.live!.humidity ?? 0) : data.demo!.humidity
  const cropHealthScore = isLive ? (data.live!.cropHealthScore ?? 0) : data.demo!.cropHealthScore
  const totalAreaHa = isLive ? data.live!.totalAreaHa : settings.farmAreaHa
  const totalFarms = isLive ? data.live!.totalFarms : 1
  const totalFields = isLive ? data.live!.totalFields : 6
  const waterTodayL = isLive ? data.live!.waterTodayL : data.demo!.waterTodayL
  const waterWeekL = isLive ? data.live!.waterWeekL : data.demo!.waterWeekL
  const irrigationStatus = isLive ? data.live!.irrigationStatus : (demoIrrigationActive ? 'Running' : data.demo!.irrigationStatus)
  const trend = isLive ? data.live!.trend : data.demo!.trend

  const sensors: Sensor[] = isLive
    ? data.live!.sensors.map((s) => ({
        id: s._id,
        name: s.name,
        zoneName: s.zoneName,
        type: s.type,
        category: s.category,
        depthCm: s.depthCm,
        protocol: s.protocol,
        readingMoisture: s.readingMoisture,
        readingLabel: s.readingLabel,
        battery: s.battery,
        signal: s.signal,
        status: s.status,
        lastSeen: new Date(s.lastSeenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }))
    : data.demo!.sensors

  const latestDecision: Decision | null = isLive
    ? data.live!.latestDecision
      ? {
          id: data.live!.latestDecision._id,
          time: new Date(data.live!.latestDecision.createdAt).toLocaleString(),
          zone: data.live!.latestDecision.zone,
          action: data.live!.latestDecision.action,
          durationMin: data.live!.latestDecision.durationMin,
          waterEstimateL: data.live!.latestDecision.waterEstimateL,
          confidence: data.live!.latestDecision.confidence,
          moisture: data.live!.latestDecision.moistureAtDecision,
          edgeLatencyMs: data.live!.latestDecision.edgeLatencyMs,
          reasons: data.live!.latestDecision.reasons,
          factors: data.live!.latestDecision.factors,
        }
      : null
    : data.demo!.latestDecision

  const s = moistureStatus(avgMoisture)
  const healthy = sensors.filter((x) => x.status === 'good').length
  const sensorActivityData = sensors.map((node) => ({
    name: node.name.split(' ').slice(-1)[0],
    signal: node.signal,
    battery: node.battery,
  }))

  return (
    <>
      <PageHeader
        title={t.pages.dashboardTitle}
        description={
          isLive
            ? `Connected to MongoDB Atlas · ${totalFarms} farm(s), ${totalFields} zone(s) · Status: ${irrigationStatus}`
            : `${settings.primaryCrop} · ${settings.farmAreaHa} ha · Guest Demo Preview`
        }
        action={
          <div className="flex flex-wrap gap-2">
            {!isLive && (
              <button
                type="button"
                onClick={() => {
                  setDemoIrrigationActive(!demoIrrigationActive)
                  pushToast(demoIrrigationActive ? 'Demo irrigation cycle paused' : 'Demo irrigation cycle started')
                }}
                className="btn-primary text-xs"
              >
                <Play size={14} /> {demoIrrigationActive ? t.pages.pausePulse : t.pages.startPulse}
              </button>
            )}
            <Link to="/dashboard/digital-field" className="btn text-xs">
              <Map size={14} /> {t.pages.aerialView}
            </Link>
            <button type="button" onClick={reload} className="btn text-xs" aria-label="Refresh dashboard">
              <RefreshCw size={14} />
            </button>
          </div>
        }
      />

      <PageVisualBanner
        imageSrc={heroSmartFarmImg}
        imageAlt="Precision-irrigated farm rows at sunrise"
        badge={isLive ? 'Live MongoDB Backend Connected' : 'Guest Demo Mode · Sign in for MongoDB Sync'}
        title={settings.farmName}
        subtitle={`${settings.farmLocation} · ${totalAreaHa} ha`}
        rightSlot={
          isLive && totalFarms === 0 ? (
            <button type="button" disabled={seeding} onClick={handleSeedFarm} className="btn-lime text-xs">
              <Database size={14} /> {seeding ? 'Creating Starter Farm…' : 'Initialize Sample Farm in MongoDB'}
            </button>
          ) : (
            <Link to="/dashboard/digital-field" className="btn-lime text-xs">
              {t.pages.inspectZones}
            </Link>
          )
        }
      />

      <div className="mb-5">
        <DemoNote>
          {isLive
            ? 'Live metrics below are queried from MongoDB Atlas (/api/dashboard & /api/water). Edge AI gateway & irrigation valve controls remain software simulations.'
            : 'You are viewing Guest Demo Preview data. Sign in with Google or an account to store and query real records in MongoDB Atlas.'}
        </DemoNote>
      </div>

      {isLive && totalFarms === 0 && (
        <div className="mb-5">
          <EmptyState
            title="Your MongoDB account has no farms yet"
            text="Create a farm in Digital Field or click 'Initialize Sample Farm in MongoDB' above to populate zones, sensors, readings, and water logs via backend POST endpoints."
          />
        </div>
      )}

      {/* Primary KPI Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t.pages.soilMoisture} value={avgMoisture || '—'} unit={avgMoisture ? '%' : ''} icon={Droplets} status={s} badge={isLive ? 'DB latest' : 'Demo avg'} hint="Target 45–65%" />
        <StatCard label={t.pages.temperature} value={temperature || '—'} unit={temperature ? '°C' : ''} icon={Thermometer} status="good" badge={isLive ? 'DB latest' : 'Optimal'} hint="Canopy ambient" />
        <StatCard label={t.pages.humidity} value={humidity || '—'} unit={humidity ? '%' : ''} icon={Gauge} status="good" badge={isLive ? 'DB latest' : 'Balanced'} hint="Microclimate RH" />
        <StatCard label={t.pages.cropHealth} value={cropHealthScore || '—'} unit={cropHealthScore ? '/100' : ''} icon={Sprout} status="good" badge={isLive ? 'Crop DB' : 'Healthy'} hint="Crop health index" />
      </div>

      {/* Farm & Operational Summary Strip */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">{t.pages.totalFarmArea}</p>
            <p className="mt-0.5 font-display text-lg font-bold">{totalAreaHa} ha ({totalFields} zones)</p>
          </div>
          <Map size={18} className="text-forest" />
        </div>
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">{t.pages.activeSensors}</p>
            <p className="mt-0.5 font-display text-lg font-bold">{healthy} / {sensors.length}</p>
          </div>
          <Cpu size={18} className="text-forest" />
        </div>
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">{t.pages.waterToday}</p>
            <p className="mt-0.5 font-display text-lg font-bold">{fmtL(waterTodayL)} <span className="text-xs font-normal text-ink/50">({fmtL(waterWeekL)} total)</span></p>
          </div>
          <Waves size={18} className="text-forest" />
        </div>
        <div className="card flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-ink/55">{t.pages.irrigationStatus}</p>
            <p className="mt-0.5 font-display text-lg font-bold">{irrigationStatus}</p>
          </div>
          <StatusBadge status={irrigationStatus === 'Running' ? 'info' : 'good'}>{irrigationStatus}</StatusBadge>
        </div>
      </div>

      {/* Moisture Trend + Latest Decision */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <SoilMoistureChart
          className="lg:col-span-2"
          title="Soil moisture trend"
          subtitle={isLive ? 'Historical sensor readings from MongoDB (%)' : 'Simulated 24-hour field average (%)'}
          data={trend.length > 0 ? trend : [{ label: 'Now', moisture: avgMoisture, temperature, humidity }]}
        />
        {latestDecision ? (
          <IrrigationDecisionCard decision={latestDecision} />
        ) : (
          <div className="card card-pad flex flex-col justify-center">
            <EmptyState title="No irrigation decisions yet" text="Evaluate an irrigation decision in Irrigation Decisions to see recommendations here." />
          </div>
        )}
      </div>

      {/* Edge AI Gateway (clearly frontend simulation — no backend API) + Quick Actions */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EdgeAiCard node={edgeNode} />
        </div>
        <section className="card card-pad flex flex-col justify-between">
          <div>
            <h2 className="font-display font-bold">{t.common.quickActions}</h2>
            <p className="mt-1 text-xs text-ink/55">{t.common.demoMode}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link to="/dashboard/disease-detection" className="btn justify-start px-3 py-2 text-xs"><ScanSearch size={14} className="text-forest" /> {t.navItems['/dashboard/disease-detection']}</Link>
            <Link to="/dashboard/what-if-simulator" className="btn justify-start px-3 py-2 text-xs"><Activity size={14} className="text-forest" /> {t.navItems['/dashboard/what-if-simulator']}</Link>
            <Link to="/dashboard/soil-monitoring" className="btn justify-start px-3 py-2 text-xs"><Droplets size={14} className="text-forest" /> {t.navItems['/dashboard/soil-monitoring']}</Link>
            <Link to="/dashboard/farmer-advisory" className="btn justify-start px-3 py-2 text-xs"><Sprout size={14} className="text-forest" /> {t.navItems['/dashboard/farmer-advisory']}</Link>
          </div>
        </section>
      </div>

      {/* Water Usage + Sensor Activity + Alerts */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <WaterUsageChart
          title="Water consumption"
          subtitle={isLive ? 'MongoDB daily logs vs baseline (L)' : 'Simulated daily usage vs baseline (L)'}
          data={data.waterDaily}
          showBaseline
        />
        <ChartCard title="Sensor signal & battery" subtitle={isLive ? 'Registered MongoDB IoT nodes (%)' : 'Simulated IoT node link quality (%)'}>
          {sensorActivityData.length > 0 ? (
            <ResponsiveContainer>
              <BarChart data={sensorActivityData}>
                <CartesianGrid stroke="#13221914" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} width={32} />
                <Tooltip />
                <Bar dataKey="signal" name="Signal %" fill="#1B6B3A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="battery" name="Battery %" fill="#86B896" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No sensors registered" text="Register sensors in Device Monitoring to inspect signal and battery metrics." />
          )}
        </ChartCard>
        <section className="card card-pad">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold">{t.common.recentAlerts}</h2>
            <Link to="/dashboard/notifications" className="text-xs font-semibold text-forest hover:underline">{t.common.viewAll}</Link>
          </div>
          {notifications.length === 0 ? (
            <p className="mt-4 text-xs text-ink/55">No notifications yet.</p>
          ) : (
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
          )}
        </section>
      </div>

      {/* IoT Node Health List */}
      <section className="card card-pad mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold">Active IoT sensor fleet {isLive ? '(MongoDB)' : '(Simulated)'}</h2>
            <p className="text-xs text-ink/55">{healthy} of {sensors.length} field devices operating nominally</p>
          </div>
          <Link to="/dashboard/devices" className="btn text-xs">{t.common.manageDevices}</Link>
        </div>
        {sensors.length === 0 ? (
          <p className="mt-3 text-xs text-ink/60">No sensors registered for this account yet.</p>
        ) : (
          <div className="mt-2 grid gap-x-6 divide-y divide-ink/10 md:grid-cols-2 md:divide-y-0">
            {sensors.slice(0, 6).map((x) => (
              <div key={x.id} className="border-b border-ink/10 last:border-b-0">
                <SensorCard sensor={x} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
