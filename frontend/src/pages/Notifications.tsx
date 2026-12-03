import { useState } from 'react'
import { BellPlus, CheckCheck, Trash2 } from 'lucide-react'
import environmentFieldImg from '../assets/environment-weather-field.jpg'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import type { AppNotification } from '../types'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

export default function Notifications() {
  const { notifications, markAllRead, toggleRead, deleteNotification, clearNotifications, addNotification, pushToast, isBackendSession } = useAppContext()
  const t = useT()
  const [filter, setFilter] = useState<'all' | AppNotification['category']>('all')

  const visible = filter === 'all' ? notifications : notifications.filter((n) => n.category === filter)

  const createAlert = async () => {
    try {
      await addNotification({
        title: 'Moisture Drift Alert',
        message: 'Zone B3 soil probe detected a 4% moisture drop over the last hour.',
        category: 'alert',
        status: 'warning',
      })
      pushToast(isBackendSession ? 'Alert saved to MongoDB' : 'Added demo alert', 'info')
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create alert', 'warning')
    }
  }

  return (
    <>
      <PageHeader
        title={t.pages.notificationsTitle}
        description={t.pages.notificationsDesc}
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={createAlert} className="btn py-2 text-xs">
              <BellPlus size={14} /> Add Alert
            </button>
            <button type="button" onClick={() => markAllRead()} className="btn py-2 text-xs">
              <CheckCheck size={14} /> {t.common.markAllRead}
            </button>
            <button type="button" onClick={() => clearNotifications()} className="btn py-2 text-xs text-clay">
              <Trash2 size={14} /> Clear
            </button>
          </div>
        }
      />

      <PageVisualBanner
        imageSrc={environmentFieldImg}
        imageAlt="Sunlit agricultural crop field"
        badge={isBackendSession ? 'MongoDB Alerts (/api/notifications)' : 'Alert Feed (Demo)'}
        title="Real-Time Field & Edge AI Alert Center"
        subtitle="Track moisture threshold crossings, sensor battery warnings, and flowering stage advisories."
        heightClass="min-h-[155px]"
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Notifications are persisted and synchronized with MongoDB (/api/notifications).'
            : 'Notifications are local demo events saved in your browser.'}
        </DemoNote>
      </div>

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
        <EmptyState title="No notifications" text="All alerts have been cleared or filtered out. Click 'Add Alert' to create one." />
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
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggleRead(n.id)} className="btn py-1.5 text-xs">
                  {n.read ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button type="button" onClick={() => deleteNotification(n.id)} className="btn py-1.5 text-xs text-clay" aria-label="Delete notification">
                  <Trash2 size={13} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
