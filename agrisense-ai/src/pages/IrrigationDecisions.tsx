import { CheckCircle2 } from 'lucide-react'
import { getIrrigationDecisions } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import IrrigationDecisionCard from '../components/irrigation/IrrigationDecisionCard'
import DecisionHistory from '../components/irrigation/DecisionHistory'
import { moistureStatus } from '../utils/format'

export default function IrrigationDecisions() {
  const { data, loading } = useAsync(getIrrigationDecisions)
  if (loading || !data) return <LoadingState />
  const d = data[0]
  const metrics = [
    { label: 'Soil moisture', value: `${d.moisture}%`, meter: d.moisture, status: moistureStatus(d.moisture), note: 'Comfort range 45–65%' },
    { label: 'Crop water requirement', value: '5.5 mm/day', meter: 71, status: 'warning' as const, note: '3.9 mm received today' },
    { label: 'Sensor reliability', value: '82%', meter: 82, status: 'good' as const, note: '5 of 6 sensors reporting normally' },
    { label: 'Decision confidence', value: `${d.confidence}%`, meter: d.confidence, status: 'good' as const, note: 'Demo value' },
  ]
  return (
    <>
      <PageHeader title="Irrigation Decisions" description="What the system recommends, and the reasons behind it." />
      <div className="mb-4"><DemoNote>Recommendations are demo data. This page does not control any pump.</DemoNote></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <IrrigationDecisionCard decision={d} title="Current recommendation" />
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {metrics.map((m) => (
            <div key={m.label} className="card card-pad"><p className="label">{m.label}</p><p className="mt-1 text-2xl font-semibold">{m.value}</p>
              <div className="mt-2"><Meter value={m.meter} status={m.status} label={m.label} /></div><p className="mt-2 text-xs text-ink/50">{m.note}</p></div>
          ))}
        </div>
      </div>
      <section className="card card-pad mt-4">
        <h2 className="text-lg font-semibold">Why was this decision made?</h2>
        <p className="mb-4 text-sm text-ink/60">Recommended action: <strong>{d.action} {d.zone} for {d.durationMin} minutes</strong></p>
        <ul className="space-y-3">
          {d.reasons.map((r) => <li key={r} className="flex items-start gap-3 text-sm"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-forest" />{r}</li>)}
        </ul>
      </section>
      <section className="card card-pad mt-4"><h2 className="font-semibold">Decision history</h2><DecisionHistory decisions={data} /></section>
    </>
  )
}
