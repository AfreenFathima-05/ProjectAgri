import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import aerialFieldImg from '../assets/digital-field-aerial.jpg'
import {
  createFarmApi,
  createFieldApi,
  deleteFarmApi,
  deleteFieldApi,
  getFarmsApi,
  getFieldData,
  getFieldsApi,
  getReadingsApi,
  getSensorsApi,
  type BackendFarm,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { moistureLabel, moistureStatus } from '../utils/format'
import { useT } from '../utils/i18n'
import type { Sensor, Zone } from '../types'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import FieldZoneCard from '../components/field/FieldZoneCard'
import SensorCard from '../components/dashboard/SensorCard'
import SoilMoistureChart from '../components/charts/SoilMoistureChart'
import PhotoFieldTwin from '../components/visuals/PhotoFieldTwin'

export default function DigitalField() {
  const { isBackendSession, pushToast } = useAppContext()
  const t = useT()
  const [selectedId, setSelectedId] = useState('')
  const [farmName, setFarmName] = useState('')
  const [farmLocation, setFarmLocation] = useState('Coimbatore')
  const [farmAreaHa, setFarmAreaHa] = useState(2.0)

  const [selectedFarmId, setSelectedFarmId] = useState('')
  const [zoneName, setZoneName] = useState('')
  const [zoneCrop, setZoneCrop] = useState('Tomato')
  const [zoneAreaM2, setZoneAreaM2] = useState(4000)
  const [zoneMoisture, setZoneMoisture] = useState(58)

  const { data, loading, error, reload } = useAsync(async () => {
    if (!isBackendSession) {
      const demo = await getFieldData()
      return { mode: 'guest' as const, farms: [] as BackendFarm[], zones: demo.zones, sensors: demo.sensors }
    }
    const [farmsRes, fieldsRes, sensorsRes, readingsRes] = await Promise.all([
      getFarmsApi(),
      getFieldsApi(),
      getSensorsApi(),
      getReadingsApi({ limit: 20 }),
    ])

    const defaultTrend = readingsRes.data
      .slice()
      .reverse()
      .map((r) => ({
        label: new Date(r.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        moisture: r.moisture,
        temperature: r.temperature,
        humidity: r.humidity,
      }))

    const mappedSensors: Sensor[] = sensorsRes.data.map((s) => ({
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

    const mappedZones: Zone[] = fieldsRes.data.map((f, idx) => {
      const linkedSensor = sensorsRes.data.find((s) => s.field === f._id || s.zoneName === f.name)
      return {
        id: f._id,
        name: f.name,
        crop: f.crop,
        areaM2: f.areaM2,
        moisture: f.moisture,
        temperature: f.temperature,
        ph: f.ph,
        ec: f.ec,
        waterUsedL: f.waterUsedL,
        status: f.status,
        sensorId: linkedSensor?._id || '',
        col: f.col ?? idx % 3,
        row: f.row ?? Math.floor(idx / 3),
        irrigating: f.irrigating,
        trend: defaultTrend.length > 0 ? defaultTrend : [{ label: 'Now', moisture: f.moisture, temperature: f.temperature, humidity: 70 }],
      }
    })

    return { mode: 'live' as const, farms: farmsRes.data, zones: mappedZones, sensors: mappedSensors }
  }, [isBackendSession])

  if (loading || !data) return <LoadingState />

  const activeFarmId = selectedFarmId || data.farms[0]?._id || ''
  const zone = data.zones.find((z) => z.id === selectedId) ?? data.zones[0]
  const sensor = zone ? data.sensors.find((s) => s.id === zone.sensorId) : undefined

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await createFarmApi({ name: farmName.trim(), location: farmLocation.trim(), areaHa: Number(farmAreaHa) })
      setFarmName('')
      setSelectedFarmId(res.data._id)
      pushToast(`Farm "${res.data.name}" saved to MongoDB`)
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create farm', 'warning')
    }
  }

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeFarmId) {
      pushToast('Create a farm first', 'warning')
      return
    }
    try {
      const idx = data.zones.length
      const res = await createFieldApi({
        farm: activeFarmId,
        name: zoneName.trim(),
        crop: zoneCrop.trim(),
        areaM2: Number(zoneAreaM2),
        moisture: Number(zoneMoisture),
        col: idx % 3,
        row: Math.floor(idx / 3),
      })
      setZoneName('')
      setSelectedId(res.data._id)
      pushToast(`Zone "${res.data.name}" saved to MongoDB`)
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create zone', 'warning')
    }
  }

  const handleDeleteZone = async (id: string) => {
    try {
      await deleteFieldApi(id)
      pushToast('Zone deleted from MongoDB', 'info')
      setSelectedId('')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Delete failed', 'warning')
    }
  }

  const handleDeleteFarm = async (id: string) => {
    try {
      await deleteFarmApi(id)
      pushToast('Farm and its zones deleted', 'info')
      setSelectedFarmId('')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Delete failed', 'warning')
    }
  }

  return (
    <>
      <PageHeader title={t.pages.digitalFieldTitle} description={t.pages.digitalFieldDesc} />
      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Farms and field zones below are synced live with MongoDB (/api/farms & /api/fields).'
            : 'Guest preview mode. Sign in to create and manage real farms and field zones in MongoDB.'}
        </DemoNote>
      </div>

      {error && <p className="mb-4 text-sm font-medium text-clay">{error}</p>}

      {isBackendSession && (
        <div className="mb-5 grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleCreateFarm} className="card card-pad space-y-3">
            <h2 className="font-display text-base font-bold">Create Farm (MongoDB)</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input required placeholder="Farm name" value={farmName} onChange={(e) => setFarmName(e.target.value)} className="input-field py-2 text-xs" />
              <input required placeholder="Location" value={farmLocation} onChange={(e) => setFarmLocation(e.target.value)} className="input-field py-2 text-xs" />
              <input required type="number" step="0.1" min="0.1" placeholder="Area ha" value={farmAreaHa} onChange={(e) => setFarmAreaHa(Number(e.target.value))} className="input-field py-2 text-xs" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {data.farms.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <select aria-label="Active farm" value={activeFarmId} onChange={(e) => setSelectedFarmId(e.target.value)} className="input-field w-auto py-1.5 text-xs">
                    {data.farms.map((f) => <option key={f._id} value={f._id}>{f.name} ({f.areaHa} ha)</option>)}
                  </select>
                  <button type="button" onClick={() => handleDeleteFarm(activeFarmId)} className="btn py-1.5 text-xs text-clay" title="Delete selected farm">
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
              <button type="submit" className="btn-primary ml-auto py-2 text-xs"><Plus size={14} /> Add Farm</button>
            </div>
          </form>

          <form onSubmit={handleCreateZone} className="card card-pad space-y-3">
            <h2 className="font-display text-base font-bold">Add Field / Zone (MongoDB)</h2>
            <div className="grid gap-2 sm:grid-cols-4">
              <input required placeholder="Zone A1" value={zoneName} onChange={(e) => setZoneName(e.target.value)} className="input-field py-2 text-xs" />
              <input required placeholder="Crop" value={zoneCrop} onChange={(e) => setZoneCrop(e.target.value)} className="input-field py-2 text-xs" />
              <input required type="number" min="10" placeholder="Area m²" value={zoneAreaM2} onChange={(e) => setZoneAreaM2(Number(e.target.value))} className="input-field py-2 text-xs" />
              <input required type="number" min="0" max="100" placeholder="Moisture %" value={zoneMoisture} onChange={(e) => setZoneMoisture(Number(e.target.value))} className="input-field py-2 text-xs" />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={!activeFarmId} className="btn-primary py-2 text-xs disabled:opacity-50"><Plus size={14} /> Add Zone</button>
            </div>
          </form>
        </div>
      )}

      {!zone ? (
        <EmptyState title="No field zones found" text="Create a farm and add at least one zone above to visualize it on the map." />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <PhotoFieldTwin
                zones={data.zones}
                selectedId={zone.id}
                onSelect={setSelectedId}
                imageSrc={aerialFieldImg}
                title="Aerial Precision Plot View"
                subtitle="Select any crop zone marker or toggle to the schematic zone map"
                heightClass="h-[360px] sm:h-[430px]"
              />
            </div>

            <section className="card card-pad flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold">{zone.name}</h2>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={moistureStatus(zone.moisture)}>{moistureLabel(moistureStatus(zone.moisture))}</StatusBadge>
                    {isBackendSession && (
                      <button type="button" onClick={() => handleDeleteZone(zone.id)} className="rounded-lg p-1.5 text-clay hover:bg-clay/10" title="Delete zone">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-xs text-ink/55">Crop: {zone.crop} · {zone.areaM2.toLocaleString()} m²</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-ivory p-3">
                    <dt className="text-xs text-ink/55">Soil Moisture</dt>
                    <dd className="mt-0.5 font-display text-lg font-bold">{zone.moisture}%</dd>
                  </div>
                  <div className="rounded-xl bg-ivory p-3">
                    <dt className="text-xs text-ink/55">Temperature</dt>
                    <dd className="mt-0.5 font-display text-lg font-bold">{zone.temperature} °C</dd>
                  </div>
                  <div className="rounded-xl bg-ivory p-3">
                    <dt className="text-xs text-ink/55">Soil pH / EC</dt>
                    <dd className="mt-0.5 font-semibold">{zone.ph} · {zone.ec} dS/m</dd>
                  </div>
                  <div className="rounded-xl bg-ivory p-3">
                    <dt className="text-xs text-ink/55">Water (week)</dt>
                    <dd className="mt-0.5 font-semibold">{zone.waterUsedL} L</dd>
                  </div>
                </dl>
              </div>
              {sensor && (
                <div className="mt-4 border-t border-ink/10 pt-2">
                  <SensorCard sensor={sensor} />
                </div>
              )}
            </section>
          </div>

          <div className="mt-5">
            <SoilMoistureChart
              title={`${zone.name} moisture analytics`}
              subtitle={isBackendSession ? 'Recent readings from MongoDB (%)' : 'Simulated 24-hour probe curve (%)'}
              data={zone.trend}
            />
          </div>

          <h2 className="mb-3 mt-6 font-display text-lg font-bold">Select a farm zone</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.zones.map((z) => (
              <FieldZoneCard key={z.id} zone={z} selected={z.id === zone.id} onSelect={() => setSelectedId(z.id)} />
            ))}
          </div>
        </>
      )}
    </>
  )
}
