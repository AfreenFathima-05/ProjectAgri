import { lazy } from 'react'
import { CheckCircle2, Clock, Leaf } from 'lucide-react'
import tomatoCanopy from '../assets/crop-tomato-canopy.svg'
import { getCropData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import SceneWrapper from '../components/three/SceneWrapper'

const CropPlant3D = lazy(() => import('../components/three/CropPlant3D'))

export default function CropIntelligence() {
  const { data: c, loading } = useAsync(getCropData)
  if (loading || !c) return <LoadingState />

  const stagePct = Math.round((c.dayOfCycle / c.cycleDays) * 100)
  const waterPct = Math.round((c.waterReceivedMmToday / c.waterRequirementMmPerDay) * 100)

  return (
    <>
      <PageHeader title="Crop Intelligence" description="AI-assisted crop health index, growth timeline, leaf vigor, and environmental suitability." />
      <div className="mb-5"><DemoNote>Crop health scores, 3D plant state, and advisory insights are simulated demonstration outputs.</DemoNote></div>

      {/* Hero Editorial Visual + 3D Plant Twin */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card overflow-hidden lg:col-span-5">
          <img src={tomatoCanopy} alt="Tomato canopy illustration" className="h-56 w-full object-cover" />
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="rounded-xl bg-sage-light p-2 text-forest"><Leaf size={18} /></span>
                <div>
                  <h2 className="font-display text-lg font-bold">{c.name}</h2>
                  <p className="text-xs text-ink/60">{c.variety}</p>
                </div>
              </div>
              <StatusBadge status="good">{c.healthScore}/100 Health</StatusBadge>
            </div>
            <p className="mt-3 text-sm text-ink/75"><strong>Leaf condition:</strong> {c.leafCondition}</p>
            <p className="mt-1 text-sm text-ink/75"><strong>Environmental suitability:</strong> {c.suitabilityScore}% match</p>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-ink/60">Cycle Progress · {c.stage}</span>
                <span className="font-semibold">Day {c.dayOfCycle} / {c.cycleDays}</span>
              </div>
              <Meter value={stagePct} label="Crop cycle progress" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <SceneWrapper
            title="3D Crop Canopy Model"
            subtitle="Drag to inspect leaf structure and fruiting nodes · color synced to health score"
            heightClass="h-[340px] sm:h-[400px]"
            fallback={
              <div className="flex flex-col items-center justify-center rounded-xl bg-sage-light p-8 text-center">
                <Leaf size={36} className="text-forest" />
                <p className="mt-2 font-semibold">{c.name} · {c.stage}</p>
                <p className="text-xs text-ink/60">{c.healthLabel}</p>
              </div>
            }
          >
            <CropPlant3D healthScore={c.healthScore} stage={c.stage} />
          </SceneWrapper>
        </div>
      </div>

      {/* Growth Timeline & Water Requirement */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <section className="card card-pad lg:col-span-2">
          <h2 className="font-display text-lg font-bold">Crop Growth Timeline</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {c.timeline.map((t) => (
              <div key={t.stage} className={`rounded-xl border p-4 ${t.status === 'current' ? 'border-forest bg-sage-light/70' : 'border-ink/10 bg-ivory/60'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-forest">{t.days}</span>
                  {t.status === 'completed' ? (
                    <CheckCircle2 size={15} className="text-forest" />
                  ) : t.status === 'current' ? (
                    <StatusBadge status="info">Current</StatusBadge>
                  ) : (
                    <Clock size={14} className="text-ink/40" />
                  )}
                </div>
                <p className="mt-1.5 font-semibold text-sm">{t.stage}</p>
                <p className="mt-1 text-xs text-ink/65">{t.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card card-pad flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">Daily Water Demand</h2>
            <p className="mt-3 font-display text-3xl font-extrabold text-forest">{c.waterRequirementMmPerDay} <span className="text-sm font-normal text-ink/60">mm/day</span></p>
            <p className="mt-1 text-xs text-ink/60">Received today: {c.waterReceivedMmToday} mm ({waterPct}%)</p>
            <div className="mt-3"><Meter value={waterPct} status="warning" label="Water received vs required" /></div>
          </div>
          <div className="mt-5 border-t border-ink/10 pt-3">
            <p className="text-xs font-semibold text-ink/70">Target root-zone moisture</p>
            <p className="mt-0.5 text-sm font-bold text-forest">{c.targetMoistureMin}% – {c.targetMoistureMax}% VWC</p>
          </div>
        </section>
      </div>

      {/* Zone Stress & AI Insights */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {c.insights.map((i) => (
          <article key={i.title} className="card card-pad">
            <StatusBadge status={i.status}>Simulated AI Insight</StatusBadge>
            <h3 className="mt-3 font-display font-bold">{i.title}</h3>
            <p className="mt-1.5 text-sm text-ink/65">{i.text}</p>
          </article>
        ))}
      </div>
    </>
  )
}
