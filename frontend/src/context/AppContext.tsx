import { createContext, useContext, useEffect, useState } from 'react'
import { defaultSettings, initialNotifications } from '../data/mockData'
import type { AppNotification, LanguageCode, UserSettings } from '../types'

interface ToastItem {
  id: string
  title: string
  tone: 'success' | 'info' | 'warning'
}

interface AppContextValue {
  settings: UserSettings
  updateSettings: (partial: Partial<UserSettings>) => void
  setLanguage: (lang: LanguageCode) => void
  notifications: AppNotification[]
  unreadCount: number
  markAllRead: () => void
  toggleRead: (id: string) => void
  clearNotifications: () => void
  addNotification: (item: Omit<AppNotification, 'id' | 'read' | 'time'>) => void
  toasts: ToastItem[]
  pushToast: (title: string, tone?: ToastItem['tone']) => void
  dismissToast: (id: string) => void
  demoIrrigationActive: boolean
  setDemoIrrigationActive: (active: boolean) => void
  irrigationMode: 'auto' | 'manual'
  setIrrigationMode: (mode: 'auto' | 'manual') => void
}

const STORAGE_KEY = 'agrisense_demo_settings_v1'
const NOTIF_KEY = 'agrisense_demo_notifications_v1'

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings
    } catch {
      return defaultSettings
    }
  })

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(NOTIF_KEY)
      return saved ? JSON.parse(saved) : initialNotifications
    } catch {
      return initialNotifications
    }
  })

  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [demoIrrigationActive, setDemoIrrigationActive] = useState(true)
  const [irrigationMode, setIrrigationMode] = useState<'auto' | 'manual'>('auto')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [settings])

  useEffect(() => {
    try {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications))
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications])

  const updateSettings = (partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }

  const setLanguage = (language: LanguageCode) => {
    setSettings((prev) => ({ ...prev, language }))
  }

  const pushToast = (title: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, title, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id))

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const toggleRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)))
  }

  const clearNotifications = () => setNotifications([])

  const addNotification = (item: Omit<AppNotification, 'id' | 'read' | 'time'>) => {
    setNotifications((prev) => [
      { ...item, id: `n-${Date.now()}`, time: 'Just now', read: false },
      ...prev,
    ])
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        setLanguage,
        notifications,
        unreadCount,
        markAllRead,
        toggleRead,
        clearNotifications,
        addNotification,
        toasts,
        pushToast,
        dismissToast,
        demoIrrigationActive,
        setDemoIrrigationActive,
        irrigationMode,
        setIrrigationMode,
      }}
    >
      {children}
      {/* Global toast stack */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-elevated transition ${
              t.tone === 'warning'
                ? 'border-amberish/30 bg-white text-ink'
                : t.tone === 'info'
                  ? 'border-forest/20 bg-white text-forest'
                  : 'border-forest/20 bg-forest text-white'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-lime" />
            <span>{t.title}</span>
            <button onClick={() => dismissToast(t.id)} className="ml-2 text-xs opacity-70 hover:opacity-100" aria-label="Dismiss">
              ✕
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider')
  return ctx
}
