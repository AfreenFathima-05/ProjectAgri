import { CalendarClock, Droplets, Pause } from 'lucide-react'
import type { Decision } from '../../types'
import StatusBadge from '../ui/StatusBadge'

const actionStatus = { Irrigate: 'info', Hold: 'good', Delay: 'warning' } as const

export default function IrrigationDecisionCard({ decision, title = 'Latest recommendation' }: { decision: Decision; title?: string }) {
  const Icon = decision.action === 'Irrigate' ? Droplets : decision.action === 'Hold' ? Pause : CalendarClock
  return (
    <section className="card card-pad bg-forest-dark text-white border-forest-dark">
      <p className="text-sm text-white/70">{title}</p>
      <div className="mt-3 flex items-center gap-3">
        <span className="rounded-lg bg-lime p-2.5 text-forest-dark"><Icon size={22} /></span>
        <div>
          <p className="text-xl font-semibold">{decision.action}{decision.durationMin > 0 && ` for ${decision.durationMin} min`}</p>
          <p className="text-sm text-white/70">{decision.zone} · {decision.time}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-white/85">{decision.reasons[0]}</p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-white/70">Confidence {decision.confidence}%</span>
        <StatusBadge status={actionStatus[decision.action]}>Demo recommendation</StatusBadge>
      </div>
    </section>
  )
}
