import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { defaultSettings, initialNotifications } from '../data/mockData'
import {
  AUTH_STORAGE_KEY,
  UNAUTHORIZED_EVENT,
  createNotificationApi,
  deleteNotificationApi,
  getMeApi,
  getNotificationsApi,
  googleAuthApi,
  loginAccountApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  registerAccountApi,
  updateProfileApi,
} from '../services/api'
import type { AppNotification, AuthUser, LanguageCode, UserSettings } from '../types'

interface ToastItem {
  id: string
  title: string
  tone: 'success' | 'info' | 'warning'
}

interface AppContextValue {
  settings: UserSettings
  updateSettings: (partial: Partial<UserSettings>, syncBackend?: boolean) => Promise<void>
  setLanguage: (lang: LanguageCode) => void
  authUser: AuthUser | null
  authToken: string | null
  isAuthenticated: boolean
  isBackendSession: boolean
  loginWithAccount: (payload: { email: string; password: string }) => Promise<void>
  registerAccount: (payload: { farmerName: string; email: string; password: string; farmName?: string }) => Promise<void>
  loginWithGoogle: (payload: { email: string; farmerName: string; idToken?: string }) => Promise<void>
  logout: () => void
  notifications: AppNotification[]
  unreadCount: number
  refreshNotifications: () => Promise<void>
  markAllRead: () => Promise<void>
  toggleRead: (id: string) => Promise<void>
  clearNotifications: () => Promise<void>
  deleteNotification: (id: string) => Promise<void>
  addNotification: (item: Omit<AppNotification, 'id' | 'read' | 'time'>) => Promise<void>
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

  const [authState, setAuthState] = useState<{ user: AuthUser | null; token: string | null }>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      return saved ? JSON.parse(saved) : { user: null, token: null }
    } catch {
      return { user: null, token: null }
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

  const isBackendSession = Boolean(authState.token)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Ignore storage errors
    }
  }, [settings])

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState))
    } catch {
      // Ignore storage errors
    }
  }, [authState])

  useEffect(() => {
    if (!isBackendSession) {
      try {
        localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications))
      } catch {
        // Ignore storage errors
      }
    }
  }, [notifications, isBackendSession])

  const pushToast = useCallback((title: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, title, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }, [])

  const applySession = useCallback((user: AuthUser & Partial<UserSettings>, token: string | null) => {
    setAuthState({ user, token })
    setSettings((prev) => ({
      ...prev,
      farmerName: user.farmerName || prev.farmerName,
      email: user.email || prev.email,
      farmName: user.farmName || prev.farmName,
      farmLocation: user.farmLocation || prev.farmLocation,
      farmAreaHa: user.farmAreaHa || prev.farmAreaHa,
      primaryCrop: user.primaryCrop || prev.primaryCrop,
      language: user.language || prev.language,
      enable3D: user.enable3D ?? prev.enable3D,
      moistureMin: user.moistureMin ?? prev.moistureMin,
      moistureMax: user.moistureMax ?? prev.moistureMax,
      notifications: user.notifications ?? prev.notifications,
    }))
  }, [])

  const refreshNotifications = useCallback(async () => {
    if (!authState.token) return
    try {
      const res = await getNotificationsApi()
      setNotifications(
        res.data.map((n) => ({
          id: n._id,
          title: n.title,
          message: n.message,
          time: new Date(n.createdAt).toLocaleString(),
          category: n.category === 'system' ? 'edge' : n.category,
          status: n.status,
          read: n.read,
        })),
      )
    } catch {
      // Errors handled by apiRequest / callers
    }
  }, [authState.token])

  // Verify stored JWT on boot & handle global 401 token expiry
  useEffect(() => {
    const onUnauthorized = () => {
      setAuthState({ user: null, token: null })
      pushToast('Session expired — please sign in again', 'warning')
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)

    if (authState.token) {
      getMeApi()
        .then((res) => {
          applySession(res.user, authState.token)
          return refreshNotifications()
        })
        .catch(() => {
          // 401 handler cleans up expired tokens; ignore transient offline errors
        })
    }

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [authState.token, applySession, pushToast, refreshNotifications])

  const updateSettings = async (partial: Partial<UserSettings>, syncBackend = true) => {
    setSettings((prev) => ({ ...prev, ...partial }))
    if (syncBackend && authState.token) {
      await updateProfileApi(partial)
    }
  }

  const setLanguage = (language: LanguageCode) => {
    setSettings((prev) => ({ ...prev, language }))
    if (authState.token) {
      updateProfileApi({ language }).catch(() => {
        // Non-blocking background sync
      })
    }
  }

  const loginWithAccount = async (payload: { email: string; password: string }) => {
    const res = await loginAccountApi(payload)
    applySession(res.user, res.token)
    pushToast(`Welcome back, ${res.user.farmerName}`)
  }

  const registerAccount = async (payload: {
    farmerName: string
    email: string
    password: string
    farmName?: string
  }) => {
    const res = await registerAccountApi(payload)
    applySession(res.user, res.token)
    pushToast(`Account created for ${res.user.farmerName}`)
  }

  const loginWithGoogle = async (payload: { email: string; farmerName: string; idToken?: string }) => {
    const res = await googleAuthApi(payload)
    applySession({ ...res.user, isDemoSession: Boolean(res.isDemoGoogleAuth) }, res.token)
    pushToast(
      res.isDemoGoogleAuth
        ? `Signed in via Google (Demo): ${res.user.email}`
        : `Signed in with Google as ${res.user.farmerName}`,
    )
  }

  const logout = () => {
    setAuthState({ user: null, token: null })
    setNotifications(initialNotifications)
    pushToast('Signed out', 'info')
  }

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id))

  const markAllRead = async () => {
    if (authState.token) {
      await markAllNotificationsReadApi()
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const toggleRead = async (id: string) => {
    const target = notifications.find((n) => n.id === id)
    const nextRead = target ? !target.read : true
    if (authState.token) {
      await markNotificationReadApi(id, nextRead)
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: nextRead } : n)))
  }

  const deleteNotification = async (id: string) => {
    if (authState.token) {
      await deleteNotificationApi(id)
    }
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const clearNotifications = async () => {
    if (authState.token) {
      await Promise.all(notifications.map((n) => deleteNotificationApi(n.id)))
    }
    setNotifications([])
  }

  const addNotification = async (item: Omit<AppNotification, 'id' | 'read' | 'time'>) => {
    if (authState.token) {
      const res = await createNotificationApi(item)
      setNotifications((prev) => [
        {
          id: res.data._id,
          title: res.data.title,
          message: res.data.message,
          time: new Date(res.data.createdAt).toLocaleString(),
          category: res.data.category === 'system' ? 'edge' : res.data.category,
          status: res.data.status,
          read: res.data.read,
        },
        ...prev,
      ])
      return
    }
    setNotifications((prev) => [{ ...item, id: `n-${Date.now()}`, time: 'Just now', read: false }, ...prev])
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        setLanguage,
        authUser: authState.user,
        authToken: authState.token,
        isAuthenticated: Boolean(authState.user),
        isBackendSession,
        loginWithAccount,
        registerAccount,
        loginWithGoogle,
        logout,
        notifications,
        unreadCount,
        refreshNotifications,
        markAllRead,
        toggleRead,
        clearNotifications,
        deleteNotification,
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
