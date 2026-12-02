import { Leaf } from 'lucide-react'
import { getCropData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import type { Reading } from '../types'

const ReadingList = ({ title, items }: { title: string; items: Reading[] }) => (
  <section className="card card-pad">
    <h2 className="mb-2 font-semibold">{title}</h2>
    <ul className="divide-y divide-ink/10">
      {items.map((r) => (
        <li key={r.label} className="flex items-center justify-between py-2.5 text-sm"><span className="text-ink/60">{r.label}</span><span className="flex items-center gap-2 font-medium">{r.value}<StatusBadge status={r.status}>{r.status === 'good' ? 'OK' : r.status === 'neutral' ? 'Info' : r.status === 'info' ? 'Info' : 'Watch'}</StatusBadge></span></li>
      ))}
    </ul>
  </section>
)

export default function CropIntelligence() {
  const { data: c, loading } = useAsync(getCropData)
  if (loading || !c) return <LoadingState />
  const stagePct = Math.round((c.dayOfCycle / c.cycleDays) * 100)
  const waterPct = Math.round((c.waterReceivedMmToday / c.waterRequirementMmPerDay) * 100)
  return (
    <>
      <PageHeader title="Crop Intelligence" description="How your crop is doing and what it needs right now." />
      <div className="mb-4"><DemoNote>Crop data shown here is a demo example.</DemoNote></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card card-pad lg:col-span-2">
          <div className="flex items-center gap-3"><span className="rounded-lg bg-sage-light p-2.5 text-forest"><Leaf size={22} /></span>
            <div><h2 className="text-xl font-semibold">{c.name}</h2><p className="text-sm text-ink/60">{c.variety} · Stage: {c.stage}</p></div></div>
          <div className="mt-5"><div className="mb-1 flex justify-between text-sm"><span className="label">Crop cycle</span><span>Day {c.dayOfCycle} of {c.cycleDays}</span></div><Meter value={stagePct} label="Crop cycle progress" /></div>
        </section>
        <section className="card card-pad">
          <p className="label">Crop health</p>
          <p className="mt-1 text-3xl font-semibold">{c.healthScore}<span className="text-base font-normal text-ink/50"> / 100</span></p>
          <div className="mt-2"><Meter value={c.healthScore} status="good" label="Crop health score" /></div>
          <p className="mt-3 text-sm text-ink/70">{c.healthLabel}</p>
        </section>
        <ReadingList title="Soil condition" items={c.soil} />
        <ReadingList title="Environmental conditions" items={c.environment} />
        <section className="card card-pad">
          <h2 className="font-semibold">Water requirement</h2>
          <p className="mt-3 text-3xl font-semibold">{c.waterRequirementMmPerDay}<span className="text-base font-normal text-ink/50"> mm/day</span></p>
          <p className="mt-1 text-sm text-ink/60">Received today: {c.waterReceivedMmToday} mm ({waterPct}%)</p>
          <div className="mt-3"><Meter value={waterPct} status="warning" label="Water received vs required" /></div>
        </section>
      </div>
      <h2 className="mb-3 mt-6 font-semibold">Insights</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {c.insights.map((i) => (
          <article key={i.title} className="card card-pad"><StatusBadge status={i.status}>Insight</StatusBadge><h3 className="mt-3 font-medium">{i.title}</h3><p className="mt-1 text-sm text-ink/60">{i.text}</p></article>
        ))}
      </div>
    </>
  )
}
