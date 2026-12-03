import { useState } from 'react'
import { BatteryMedium, Camera, Cpu, Droplets, Plus, Radio, RefreshCw, Sun, Thermometer, Trash2, Wifi } from 'lucide-react'
import iotHardwareImg from '../assets/iot-sensor-hardware.jpg'
import { edgeNode, sensors as demoSensors } from '../data/mockData'
import {
  createSensorApi,
  deleteSensorApi,
  getFarmsApi,
  getFieldsApi,
  getSensorsApi,
  updateSensorApi,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import type { Sensor } from '../types'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import LoadingState from '../components/ui/LoadingState'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'

const categoryIcon: Record<Sensor['category'], typeof Droplets> = {
  soil: Droplets,
  temperature: Thermometer,
  humidity: Radio,
  light: Sun,
  camera: Camera,
  controller: Cpu,
}

export default function DeviceMonitoring() {
  const { pushToast, isBackendSession } = useAppContext()
  const t = useT()
  const [filter, setFilter] = useState<'all' | Sensor['category']>('all')
  const [pingingId, setPingingId] = useState<string | null>(null)

  const [newName, setNewName] = useState('')
  const [newZone, setNewZone] = useState('Zone A1')
  const [newCategory, setNewCategory] = useState<Sensor['category']>('soil')
  const [newBattery, setNewBattery] = useState(92)
  const [newSignal, setNewSignal] = useState(90)

  const { data, loading, reload } = useAsync(async () => {
    if (!isBackendSession) {
      return {
        mode: 'guest' as const,
        farms: [] as { _id: string; name: string }[],
        fields: [] as { _id: string; name: string }[],
        sensors: demoSensors,
      }
    }
    const [sRes, fRes, fldRes] = await Promise.all([
      getSensorsApi({ category: filter }),
      getFarmsApi(),
      getFieldsApi(),
    ])
    const mapped: Sensor[] = sRes.data.map((s) => ({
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
    return {
      mode: 'live' as const,
      farms: fRes.data.map((f) => ({ _id: f._id, name: f.name })),
      fields: fldRes.data.map((f) => ({ _id: f._id, name: f.name })),
      sensors: mapped,
    }
  }, [isBackendSession, filter])

  if (loading || !data) return <LoadingState />

  const filtered = isBackendSession
    ? data.sensors
    : filter === 'all'
      ? data.sensors
      : data.sensors.filter((s) => s.category === filter)

  const handleRegisterSensor = async (e: React.FormEvent) => {
    e.preventDefault()
    const farmId = data.farms[0]?._id
    if (!farmId) {
      pushToast('Create a farm in Digital Field first', 'warning')
      return
    }
    const linkedField = data.fields.find((f) => f.name === newZone)
    try {
      await createSensorApi({
        farm: farmId,
        field: linkedField?._id || null,
        name: newName.trim(),
        zoneName: newZone,
        category: newCategory,
        battery: Number(newBattery),
        signal: Number(newSignal),
      })
      setNewName('')
      pushToast('Sensor registered in MongoDB')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to register sensor', 'warning')
    }
  }

  const handlePing = async (s: Sensor) => {
    setPingingId(s.id)
    if (isBackendSession) {
      try {
        await updateSensorApi(s.id, { online: true })
        pushToast(`Heartbeat updated in MongoDB for ${s.name}`)
        reload()
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Ping failed', 'warning')
      } finally {
        setPingingId(null)
      }
      return
    }
    setTimeout(() => {
      setPingingId(null)
      pushToast(`Simulated ping OK for ${s.name} (${s.signal}% link)`)
    }, 350)
  }

  const handleDeleteSensor = async (id: string) => {
    try {
      await deleteSensorApi(id)
      pushToast('Sensor removed from MongoDB', 'info')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Delete failed', 'warning')
    }
  }

  return (
    <>
      <PageHeader title={t.pages.devicesTitle} description={t.pages.devicesDesc} />
      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Sensors below are stored in MongoDB (/api/sensors). Edge AI Gateway card remains a frontend demo visualization.'
            : 'Device statuses and ping tests are simulated frontend demonstrations.'}
        </DemoNote>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-12">
        <div className="card overflow-hidden lg:col-span-5">
          <div className="relative h-48 w-full">
            <img src={iotHardwareImg} alt="Weatherproof solar agricultural IoT soil sensor post" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#134E2B]/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <p className="text-[11px] font-bold uppercase tracking-wider text-lime">Field Node Hardware</p>
              <p className="font-display text-base font-bold">Solar LoRaWAN Soil & Microclimate Fleet</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <EdgeAiCard node={edgeNode} />
        </div>
      </div>

      {isBackendSession && (
        <form onSubmit={handleRegisterSensor} className="card card-pad mb-5">
          <h2 className="mb-3 font-display text-base font-bold">Register IoT Sensor (POST /api/sensors)</h2>
          <div className="grid gap-3 sm:grid-cols-5">
            <input required placeholder="Sensor name" value={newName} onChange={(e) => setNewName(e.target.value)} className="input-field py-2 text-xs" />
            <select aria-label="Zone" value={newZone} onChange={(e) => setNewZone(e.target.value)} className="input-field py-2 text-xs">
              {(data.fields.length > 0 ? data.fields.map((f) => f.name) : ['Zone A1', 'Zone A2', 'Zone A3', 'Zone B1']).map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            <select aria-label="Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value as Sensor['category'])} className="input-field py-2 text-xs">
              {(['soil', 'temperature', 'humidity', 'light', 'camera', 'controller'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" min={0} max={100} value={newBattery} onChange={(e) => setNewBattery(Number(e.target.value))} placeholder="Battery %" className="input-field py-2 text-xs" />
            <div className="flex gap-2">
              <input type="number" min={0} max={100} value={newSignal} onChange={(e) => setNewSignal(Number(e.target.value))} placeholder="Signal %" className="input-field py-2 text-xs" />
              <button type="submit" disabled={data.farms.length === 0} className="btn-primary shrink-0 px-3 py-2 text-xs disabled:opacity-50"><Plus size={14} /></button>
            </div>
          </div>
        </form>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'soil', 'temperature', 'humidity', 'light', 'camera', 'controller'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              filter === cat ? 'bg-forest text-white' : 'border border-ink/15 bg-white text-ink hover:bg-sage-light'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No sensors found" text="Register a sensor above or switch the category filter." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const Icon = categoryIcon[s.category]
            return (
              <article key={s.id} className="card card-pad flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-xl bg-sage-light p-2 text-forest"><Icon size={17} /></span>
                      <div>
                        <h2 className="font-semibold text-ink">{s.name}</h2>
                        <p className="text-xs text-ink/55">{s.type} · {s.zoneName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={s.status}>
                        {s.status === 'good' ? 'Online' : s.status === 'warning' ? 'Low Battery' : 'Attention'}
                      </StatusBadge>
                      {isBackendSession && (
                        <button type="button" onClick={() => handleDeleteSensor(s.id)} className="rounded-lg p-1 text-clay hover:bg-clay/10" aria-label="Delete sensor">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-ivory p-3">
                    <p className="text-[11px] text-ink/55">Latest Reading</p>
                    <p className="mt-0.5 text-sm font-bold text-ink">{s.readingLabel}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink/65">
                    <span className="inline-flex items-center gap-1"><BatteryMedium size={14} /> {s.battery}%</span>
                    <span className="inline-flex items-center gap-1"><Wifi size={14} /> {s.signal}% ({s.protocol})</span>
                    <span>Updated {s.lastSeen}</span>
                  </div>
                </div>

                <button type="button" onClick={() => handlePing(s)} className="btn mt-4 w-full py-2 text-xs">
                  <RefreshCw size={13} className={pingingId === s.id ? 'animate-spin' : ''} />
                  {pingingId === s.id ? 'Updating…' : isBackendSession ? 'Update Heartbeat (PUT)' : 'Simulate Diagnostics Ping'}
                </button>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
