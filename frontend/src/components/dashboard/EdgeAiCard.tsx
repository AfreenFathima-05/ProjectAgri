import { Cpu, HardDrive, Radio, Zap } from 'lucide-react'
import type { EdgeNode } from '../../types'
import StatusBadge from '../ui/StatusBadge'

/** Displays simulated Edge AI gateway telemetry and offline autonomy status. */
export default function EdgeAiCard({ node }: { node: EdgeNode }) {
  return (
    <section className="card card-pad">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-sage-light p-2 text-forest"><Cpu size={18} /></span>
          <div>
            <h2 className="font-semibold">Edge AI Gateway</h2>
            <p className="text-xs text-ink/50">{node.name} · {node.modelName}</p>
          </div>
        </div>
        <StatusBadge status={node.status}>Simulated Edge AI · {node.syncStatus}</StatusBadge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-lg bg-sage-light/70 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-ink/60"><Zap size={13} className="text-forest" />Local inference</dt>
          <dd className="mt-1 font-semibold">{node.inferenceLatencyMs} ms</dd>
        </div>
        <div className="rounded-lg bg-sage-light/70 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-ink/60"><HardDrive size={13} className="text-forest" />Offline autonomy</dt>
          <dd className="mt-1 font-semibold">{node.offlineAutonomyHours} h buffer</dd>
        </div>
        <div className="rounded-lg bg-sage-light/70 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-ink/60"><Radio size={13} className="text-forest" />Local decisions today</dt>
          <dd className="mt-1 font-semibold">{node.localDecisionsToday} · Sync {node.lastSync}</dd>
        </div>
      </dl>
    </section>
  )
}
