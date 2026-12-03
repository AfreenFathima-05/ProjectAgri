import { useState } from 'react'
import { Plus } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import soilRootPhoto from '../assets/soil-cross-section.jpg'
import {
  createReadingApi,
  getCropData,
  getFieldData,
  getFieldsApi,
  getReadingsApi,
  getSensorsApi,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import ChartCard from '../components/ui/ChartCard'
import StatusBadge from '../components/ui/StatusBadge'

export default function SoilMonitoring() {
  const { isBackendSession, pushToast } = useAppContext()
  const t = useT()
  const [zoneId, setZoneId] = useState('')
  const [metric, setMetric] = useState<'moisture' | 'temp' | 'ph' | 'ec'>('moisture')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Log reading form state
  const [sensorId, setSensorId] = useState('')
  const [rMoisture, setRMoisture] = useState(52)
  const [rTemp, setRTemp] = useState(28)
  const [rHumidity, setRHumidity] = useState(68)
  const [rPh, setRPh] = useState(6.5)
  const [rEc, setREc] = useState(1.2)

  const { data, loading, reload } = useAsync(async () => {
    if (!isBackendSession) {
      const [crop, field] = await Promise.all([getCropData(), getFieldData()])
      return {
        mode: 'guest' as const,
        zones: field.zones.map((z) => ({ id: z.id, name: z.name, crop: z.crop, moisture: z.moisture, temperature: z.temperature, ph: z.ph, ec: z.ec })),
        sensors: [] as { _id: string; name: string; zoneName: string }[],
        soilCards: crop.soil,
        history: crop.soilHistory,
      }
    }

    const [fieldsRes, sensorsRes, readingsRes] = await Promise.all([
      getFieldsApi(),
      getSensorsApi(),
      getReadingsApi({ startDate: startDate || undefined, endDate: endDate || undefined, limit: 30 }),
    ])

    const latest = readingsRes.data[0]
    const activeMoisture = latest?.moisture ?? fieldsRes.data[0]?.moisture ?? 0
    const activeTemp = latest?.temperature ?? fieldsRes.data[0]?.temperature ?? 0
    const activePh = latest?.ph ?? fieldsRes.data[0]?.ph ?? 6.5
    const activeEc = latest?.ec ?? fieldsRes.data[0]?.ec ?? 1.1

    const soilCards = [
      { label: 'Soil Moisture', value: `${activeMoisture}%`, range: '45–75%', status: (activeMoisture < 45 ? 'warning' : 'good') as 'good' | 'warning', explanation: 'Latest reading stored in MongoDB SensorReading.' },
      { label: 'Soil Temperature', value: `${activeTemp} °C`, range: '20–30 °C', status: 'good' as const, explanation: 'Root-zone temperature from latest probe log.' },
      { label: 'Soil pH', value: `${activePh}`, range: '6.0–6.8', status: 'good' as const, explanation: 'Acidity/alkalinity balance from probe telemetry.' },
      { label: 'Electrical Conductivity (EC)', value: `${activeEc} dS/m`, range: '0.8–1.8 dS/m', status: 'good' as const, explanation: 'Dissolved nutrient ion concentration.' },
    ]

    const history = readingsRes.data
      .slice()
      .reverse()
      .map((r) => ({
        day: new Date(r.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        moisture: r.moisture,
        temp: r.temperature,
        ph: r.ph,
        ec: r.ec,
      }))

    return {
      mode: 'live' as const,
      zones: fieldsRes.data.map((f) => ({ id: f._id, name: f.name, crop: f.crop, moisture: f.moisture, temperature: f.temperature, ph: f.ph, ec: f.ec })),
      sensors: sensorsRes.data.map((s) => ({ _id: s._id, name: s.name, zoneName: s.zoneName })),
      soilCards,
      history,
    }
  }, [isBackendSession, startDate, endDate])

  if (loading || !data) return <LoadingState />

  const zone = data.zones.find((z) => z.id === zoneId) ?? data.zones[0] ?? { id: 'default', name: 'No Zone', crop: '—', moisture: 0, temperature: 0, ph: 6.5, ec: 1.1 }
  const activeSensorId = sensorId || data.sensors[0]?._id || ''
  const metricLabel =
    metric === 'moisture' ? 'Moisture (%)' : metric === 'temp' ? 'Soil Temp (°C)' : metric === 'ph' ? 'Soil pH' : 'EC (dS/m)'

  const handleLogReading = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeSensorId) {
      pushToast('Register a sensor first in Device Monitoring', 'warning')
      return
    }
    try {
      await createReadingApi({
        sensor: activeSensorId,
        moisture: Number(rMoisture),
        temperature: Number(rTemp),
        humidity: Number(rHumidity),
        ph: Number(rPh),
        ec: Number(rEc),
        source: 'sensor',
      })
      pushToast('Reading saved to MongoDB & synced with zone')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to log reading', 'warning')
    }
  }

  return (
    <>
      <PageHeader
        title={t.pages.soilTitle}
        description={t.pages.soilDesc}
        action={
          data.zones.length > 0 && (
            <select aria-label="Select zone" value={zone.id} onChange={(e) => setZoneId(e.target.value)} className="input-field w-auto text-xs font-semibold">
              {data.zones.map((z) => <option key={z.id} value={z.id}>{z.name} ({z.moisture}%)</option>)}
            </select>
          )
        }
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Soil metrics and historical series are loaded from MongoDB (/api/readings & /api/fields).'
            : 'Guest preview mode. Sign in to store and query real sensor readings in MongoDB.'}
        </DemoNote>
      </div>

      {/* Real Soil & Root Cross-Section Photo + Depth Profile */}
      <section className="card overflow-hidden">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[280px] lg:col-span-7">
            <img src={soilRootPhoto} alt="Rich moist agricultural soil and healthy white plant roots" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#134E2B]/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-white">
              <div>
                <span className="rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-ink">{zone.name} · 20 cm Probe</span>
                <p className="mt-1 font-display text-lg font-bold">Root-Zone Soil Profile</p>
              </div>
              <div className="rounded-xl bg-[#134E2B]/85 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                {zone.moisture}% VWC · {zone.temperature} °C · pH {zone.ph}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Soil Horizon Breakdown</h2>
              <p className="mt-1 text-xs text-ink/60">Depth-specific readings for {zone.name} ({zone.crop})</p>
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-ink/10 bg-ivory p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-forest">
                    <span>0–15 cm · Topsoil Canopy Zone</span>
                    <span>{zone.moisture}% VWC</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/65">Organic humus layer supporting active feeder roots and drip infiltration.</p>
                </div>
                <div className="rounded-xl border border-forest/25 bg-sage-light/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-forest">
                    <span>20 cm · IoT Probe Depth</span>
                    <span>{zone.temperature} °C · EC {zone.ec}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/65">Primary sensor measurement depth used for irrigation evaluation.</p>
                </div>
                <div className="rounded-xl border border-ink/10 bg-ivory p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-ink/75">
                    <span>25–45 cm · Subsoil Retention</span>
                    <span>pH {zone.ph}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/65">Deeper mineral buffer zone regulating drainage and moisture reserve.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Log New Reading to MongoDB */}
      {isBackendSession && (
        <form onSubmit={handleLogReading} className="card card-pad mt-5">
          <h2 className="mb-3 font-display text-base font-bold">Record New Soil Reading (POST /api/readings)</h2>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <select aria-label="Sensor" value={activeSensorId} onChange={(e) => setSensorId(e.target.value)} className="input-field py-2 text-xs">
              {data.sensors.length === 0 && <option value="">No sensors</option>}
              {data.sensors.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <input type="number" min={0} max={100} value={rMoisture} onChange={(e) => setRMoisture(Number(e.target.value))} placeholder="Moisture %" className="input-field py-2 text-xs" />
            <input type="number" min={-20} max={70} value={rTemp} onChange={(e) => setRTemp(Number(e.target.value))} placeholder="Temp °C" className="input-field py-2 text-xs" />
            <input type="number" min={0} max={100} value={rHumidity} onChange={(e) => setRHumidity(Number(e.target.value))} placeholder="Humidity %" className="input-field py-2 text-xs" />
            <input type="number" step="0.1" min={0} max={14} value={rPh} onChange={(e) => setRPh(Number(e.target.value))} placeholder="pH" className="input-field py-2 text-xs" />
            <div className="flex gap-2">
              <input type="number" step="0.1" min={0} value={rEc} onChange={(e) => setREc(Number(e.target.value))} placeholder="EC" className="input-field py-2 text-xs" />
              <button type="submit" disabled={!activeSensorId} className="btn-primary shrink-0 px-3 py-2 text-xs disabled:opacity-50"><Plus size={14} /></button>
            </div>
          </div>
        </form>
      )}

      {/* Soil Metric Cards */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.soilCards.map((item) => (
          <section key={item.label} className="card card-pad flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-ink/60">{item.label}</p>
                <StatusBadge status={item.status}>{item.status === 'good' ? 'Optimal' : 'Watch'}</StatusBadge>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-ink">{item.value}</p>
              <p className="mt-1 text-[11px] font-medium text-forest">Suitable range: {item.range}</p>
            </div>
            <p className="mt-3 border-t border-ink/10 pt-2.5 text-xs text-ink/65">{item.explanation}</p>
          </section>
        ))}
      </div>

      {/* Historical Soil Trend with Date Filter & Parameter Tabs */}
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">Historical Soil Parameter Trend</h2>
          <div className="flex flex-wrap items-center gap-2">
            {isBackendSession && (
              <>
                <input type="date" aria-label="Start date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-field w-auto py-1 text-xs" />
                <input type="date" aria-label="End date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-field w-auto py-1 text-xs" />
              </>
            )}
            {(['moisture', 'temp', 'ph', 'ec'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMetric(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  metric === tab ? 'bg-forest text-white' : 'border border-ink/15 bg-white text-ink hover:bg-sage-light'
                }`}
              >
                {tab === 'moisture' ? 'Moisture' : tab === 'temp' ? 'Temperature' : tab.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <ChartCard title={`Historical ${metricLabel}`} subtitle={isBackendSession ? 'MongoDB SensorReading series' : 'Simulated daily probe averages'}>
          <ResponsiveContainer>
            <LineChart data={data.history}>
              <CartesianGrid stroke="#13221914" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={38} />
              <Tooltip />
              <Line type="monotone" dataKey={metric} name={metricLabel} stroke="#1B6B3A" strokeWidth={2.5} dot={{ r: 4, fill: '#A3E635', stroke: '#1B6B3A' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}
