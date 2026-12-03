import type { Status } from '../../types'

const styles: Record<Status, string> = {
  good: 'bg-forest/10 text-forest',
  warning: 'bg-amberish/10 text-amberish',
  critical: 'bg-clay/10 text-clay',
  info: 'bg-sky-700/10 text-sky-800',
  neutral: 'bg-ink/5 text-ink/70',
}
export const statusColor: Record<Status, string> = {
  good: '#1B6B3A', warning: '#B7791F', critical: '#B4472F', info: '#0369a1', neutral: '#6b7280',
}

export default function StatusBadge({ status, children }: { status: Status; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}>
    <span className="h-1.5 w-1.5 rounded-full" style={{ background: statusColor[status] }} />{children}
  </span>
}
