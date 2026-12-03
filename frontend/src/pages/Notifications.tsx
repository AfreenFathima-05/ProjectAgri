import { useState } from 'react'
import { BellPlus, CheckCheck, Trash2 } from 'lucide-react'
import { useAppContext } from '../context/AppContext'
import type { AppNotification } from '../types'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'

export default function Notifications() {
  const { notifications, markAllRead, toggleRead, clearNotifications, addNotification, pushToast } = useAppContext()
  const [filter, setFilter] = useState<'all' | AppNotification['category']>('all')

  const visible = filter === 'all' ? notifications : notifications.filter((n) => n.category === filter)

  const simulateAlert = () => {
    addNotification({
      title: 'Simulated Moisture Drift Alert',
      message: 'Zone B3 soil probe detected a 4% moisture drop over the last hour (demo event).',
      category: 'alert',
      status: 'warning',
    })
    pushToast('Added simulated alert to notification feed', 'info')
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Manage simulated field alerts, Edge AI notifications, and irrigation advisories."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={simulateAlert} className="btn py-2 text-xs">
              <BellPlus size={14} /> Simulate Alert
            </button>
            <button type="button" onClick={markAllRead} className="btn py-2 text-xs">
              <CheckCheck size={14} /> Mark All Read
            </button>
            <button type="button" onClick={clearNotifications} className="btn py-2 text-xs text-clay">
              <Trash2 size={14} /> Clear
            </button>
          </div>
        }
      />

      <div className="mb-5"><DemoNote>Notifications are local demo events saved in your browser.</DemoNote></div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'alert', 'irrigation', 'edge', 'crop'] as const).map((cat) => (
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

      {visible.length === 0 ? (
        <EmptyState title="No notifications" text="All alerts have been cleared or filtered out. Click 'Simulate Alert' to generate a sample notification." />
      ) : (
        <div className="space-y-3">
          {visible.map((n) => (
            <article key={n.id} className={`card card-pad flex flex-wrap items-start justify-between gap-4 ${n.read ? 'opacity-80' : 'border-forest/30 bg-sage-light/30'}`}>
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <StatusBadge status={n.status}>{n.category}</StatusBadge>
                  <span className="text-xs text-ink/50">{n.time}</span>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-forest" title="Unread" />}
                </div>
                <h2 className="mt-2 font-display font-bold text-ink">{n.title}</h2>
                <p className="mt-1 text-sm text-ink/70">{n.message}</p>
              </div>
              <button type="button" onClick={() => toggleRead(n.id)} className="btn py-1.5 text-xs">
                {n.read ? 'Mark Unread' : 'Mark Read'}
              </button>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
