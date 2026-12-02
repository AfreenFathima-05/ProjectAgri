import type { LucideIcon } from 'lucide-react'
import type { Status } from '../../types'
import StatusBadge from './StatusBadge'

interface Props { label: string; value: string | number; unit?: string; icon: LucideIcon; hint?: string; status?: Status; badge?: string }

export default function StatCard({ label, value, unit, icon: Icon, hint, status, badge }: Props) {
  return (
    <div className="card card-pad">
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <span className="rounded-lg bg-sage-light p-2 text-forest"><Icon size={18} /></span>
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-3xl font-semibold tracking-tight">{value}</span>
        {unit && <span className="text-sm text-ink/50">{unit}</span>}
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-ink/60">
        {status && badge && <StatusBadge status={status}>{badge}</StatusBadge>}
        {hint && <span>{hint}</span>}
      </div>
    </div>
  )
}
