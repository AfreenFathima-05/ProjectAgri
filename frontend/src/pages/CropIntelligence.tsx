import { useState } from 'react'
import { CheckCircle2, Clock, Leaf, Plus, Trash2 } from 'lucide-react'
import tomatoPhoto from '../assets/crop-tomato-leaves.jpg'
import cropBedsPhoto from '../assets/crop-variety-harvest.jpg'
import {
  createCropApi,
  deleteCropApi,
  getCropData,
  getCropsApi,
  getFarmsApi,
  getFieldsApi,
  type BackendCrop,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'

const STAGES: BackendCrop['stage'][] = ['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Ripening', 'Harvest']

export default function CropIntelligence() {
  const { isBackendSession, pushToast } = useAppContext()
  const t = useT()

  const [cropName, setCropName] = useState('')
  const [variety, setVariety] = useState('Hybrid')
  const [stage, setStage] = useState<BackendCrop['stage']>('Flowering')
  const [healthScore, setHealthScore] = useState(90)

  const { data, loading, reload } = useAsync(async () => {
    if (!isBackendSession) {
      const demo = await getCropData()
      return { mode: 'guest' as const, farms: [] as { _id: string; name: string }[], crops: [] as BackendCrop[], demo }
    }
    const [farmsRes, cropsRes, fieldsRes] = await Promise.all([getFarmsApi(), getCropsApi(), getFieldsApi()])
    const active = cropsRes.data[0] ?? null

    const timeline = active
      ? STAGES.slice(0, 4).map((st, idx) => {
          const curIdx = STAGES.indexOf(active.stage)
          return {
            stage: st,
            days: `Phase ${idx + 1}`,
            status: (idx < curIdx ? 'completed' : idx === curIdx ? 'current' : 'upcoming') as 'completed' | 'current' | 'upcoming',
            note: `Cycle stage: ${st}`,
          }
        })
      : []

    const zoneStress = fieldsRes.data.map((f) => ({
      zone: f.name,
      moisture: f.moisture,
      stressLevel: f.moisture < 45 ? 'Moisture deficit' : 'Optimal hydration',
      status: f.status,
    }))

    return {
      mode: 'live' as const,
      farms: farmsRes.data.map((f) => ({ _id: f._id, name: f.name })),
      crops: cropsRes.data,
      demo: active
        ? {
            name: active.name,
            variety: active.variety,
            stage: active.stage,
            dayOfCycle: active.dayOfCycle,
            cycleDays: active.cycleDays,
            targetMoistureMin: active.targetMoistureMin,
            targetMoistureMax: active.targetMoistureMax,
            healthScore: active.healthScore,
            healthLabel: active.healthLabel,
            leafCondition: active.leafCondition,
            suitabilityScore: active.suitabilityScore,
            soil: [],
            environment: [],
            soilHistory: [],
            timeline,
            waterRequirementMmPerDay: active.waterRequirementMmPerDay,
            waterReceivedMmToday: active.waterReceivedMmToday,
            zoneStress,
            insights: active.insights,
          }
        : null,
    }
  }, [isBackendSession])

  if (loading || !data) return <LoadingState />

  const handleCreateCrop = async (e: React.FormEvent) => {
    e.preventDefault()
    const farmId = data.farms[0]?._id
    if (!farmId) {
      pushToast('Create a farm in Digital Field first', 'warning')
      return
    }
    try {
      await createCropApi({
        farm: farmId,
        name: cropName.trim(),
        variety: variety.trim(),
        stage,
        healthScore: Number(healthScore),
      })
      setCropName('')
      pushToast('Crop record saved to MongoDB')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create crop', 'warning')
    }
  }

  const handleDeleteCrop = async (id: string) => {
    try {
      await deleteCropApi(id)
      pushToast('Crop record deleted', 'info')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete crop', 'warning')
    }
  }

  const c = data.demo

  return (
    <>
      <PageHeader title={t.pages.cropTitle} description={t.pages.cropDesc} />
      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Crop records below are persisted in MongoDB (/api/crops) and cross-referenced with your field zones.'
            : 'Guest preview mode. Sign in to create and manage crop records in MongoDB.'}
        </DemoNote>
      </div>

      {isBackendSession && (
        <form onSubmit={handleCreateCrop} className="card card-pad mb-5">
          <h2 className="mb-3 font-display text-base font-bold">Add Crop Record (POST /api/crops)</h2>
          <div className="grid gap-3 sm:grid-cols-5">
            <input required placeholder="Crop name (e.g. Tomato)" value={cropName} onChange={(e) => setCropName(e.target.value)} className="input-field py-2 text-xs" />
            <input placeholder="Variety" value={variety} onChange={(e) => setVariety(e.target.value)} className="input-field py-2 text-xs" />
            <select aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value as BackendCrop['stage'])} className="input-field py-2 text-xs">
              {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
            <input type="number" min={0} max={100} value={healthScore} onChange={(e) => setHealthScore(Number(e.target.value))} placeholder="Health 0-100" className="input-field py-2 text-xs" />
            <button type="submit" disabled={data.farms.length === 0} className="btn-primary py-2 text-xs disabled:opacity-50"><Plus size={14} /> Add Crop</button>
          </div>
        </form>
      )}

      {!c ? (
        <EmptyState title="No crop records in MongoDB" text="Add a crop record above to monitor stage progress, water demand, and zone stress." />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="card overflow-hidden lg:col-span-6">
              <div className="relative h-64 w-full sm:h-72">
                <img src={tomatoPhoto} alt="Healthy tomato plants with lush foliage and ripening fruit" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#134E2B]/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <div>
                    <p className="text-xs font-semibold text-lime">{c.variety}</p>
                    <h2 className="font-display text-2xl font-bold">{c.name} · {c.stage}</h2>
                  </div>
                  <span className="rounded-xl bg-lime px-3 py-1.5 text-sm font-extrabold text-ink">{c.healthScore}/100</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2 text-sm text-ink/75">
                  <span className="flex items-center gap-2"><Leaf size={16} className="text-forest" /> <strong>Leaf condition:</strong> {c.leafCondition}</span>
                  {isBackendSession && data.crops[0] && (
                    <button type="button" onClick={() => handleDeleteCrop(data.crops[0]._id)} className="text-xs text-clay hover:underline">
                      <Trash2 size={14} className="inline" /> Delete
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-ink/75"><strong>Environmental suitability:</strong> {c.suitabilityScore}% match</p>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-ink/60">Cycle Progress · {c.stage}</span>
                    <span className="font-semibold">Day {c.dayOfCycle} / {c.cycleDays}</span>
                  </div>
                  <Meter value={Math.round((c.dayOfCycle / c.cycleDays) * 100)} label="Crop cycle progress" />
                </div>
              </div>
            </div>

            <div className="card overflow-hidden lg:col-span-6 flex flex-col justify-between">
              <div className="relative h-48 w-full">
                <img src={cropBedsPhoto} alt="Mixed vegetable crop beds" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#134E2B]/80 via-[#1B6B3A]/20 to-transparent" />
                <p className="absolute bottom-3 left-4 text-sm font-bold text-white">Zone-by-Zone Crop Stress Summary</p>
              </div>
              <div className="grid gap-3 p-5 sm:grid-cols-2">
                {c.zoneStress.length === 0 ? (
                  <p className="col-span-2 text-xs text-ink/60">No field zones added yet.</p>
                ) : (
                  c.zoneStress.map((zs) => (
                    <div key={zs.zone} className="rounded-xl border border-ink/10 bg-ivory p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink">{zs.zone}</span>
                        <StatusBadge status={zs.status}>{zs.moisture}%</StatusBadge>
                      </div>
                      <p className="mt-1.5 text-xs text-ink/65">{zs.stressLevel}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <section className="card card-pad lg:col-span-2">
              <h2 className="font-display text-lg font-bold">Crop Growth Timeline</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {c.timeline.map((tl) => (
                  <div key={tl.stage} className={`rounded-xl border p-4 ${tl.status === 'current' ? 'border-forest bg-sage-light/70' : 'border-ink/10 bg-ivory/60'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-forest">{tl.days}</span>
                      {tl.status === 'completed' ? <CheckCircle2 size={15} className="text-forest" /> : tl.status === 'current' ? <StatusBadge status="info">Current</StatusBadge> : <Clock size={14} className="text-ink/40" />}
                    </div>
                    <p className="mt-1.5 font-semibold text-sm">{tl.stage}</p>
                    <p className="mt-1 text-xs text-ink/65">{tl.note}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="card card-pad flex flex-col justify-between">
              <div>
                <h2 className="font-display text-lg font-bold">Daily Water Demand</h2>
                <p className="mt-3 font-display text-3xl font-extrabold text-forest">{c.waterRequirementMmPerDay} <span className="text-sm font-normal text-ink/60">mm/day</span></p>
                <p className="mt-1 text-xs text-ink/60">Received today: {c.waterReceivedMmToday} mm ({Math.round((c.waterReceivedMmToday / (c.waterRequirementMmPerDay || 1)) * 100)}%)</p>
                <div className="mt-3"><Meter value={Math.round((c.waterReceivedMmToday / (c.waterRequirementMmPerDay || 1)) * 100)} status="warning" label="Water received vs required" /></div>
              </div>
              <div className="mt-5 border-t border-ink/10 pt-3">
                <p className="text-xs font-semibold text-ink/70">Target root-zone moisture</p>
                <p className="mt-0.5 text-sm font-bold text-forest">{c.targetMoistureMin}% – {c.targetMoistureMax}% VWC</p>
              </div>
            </section>
          </div>

          {c.insights.length > 0 && (
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {c.insights.map((i) => (
                <article key={i.title} className="card card-pad">
                  <StatusBadge status={i.status}>Crop Insight</StatusBadge>
                  <h3 className="mt-3 font-display font-bold">{i.title}</h3>
                  <p className="mt-1.5 text-sm text-ink/65">{i.text}</p>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  )
}
