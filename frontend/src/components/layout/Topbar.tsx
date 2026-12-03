import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, Globe, LogIn, LogOut, Menu, Search, Settings as SettingsIcon, User } from 'lucide-react'
import { useAppContext } from '../../context/AppContext'
import { useT } from '../../utils/i18n'
import type { LanguageCode } from '../../types'
import { navItems } from './navItems'

export default function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { settings, setLanguage, unreadCount, notifications, markAllRead, authUser, isAuthenticated, logout } = useAppContext()
  const t = useT()
  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const current = navItems.find((n) => n.path === pathname) ?? navItems[0]
  const currentTitle = t.navItems[current.path as keyof typeof t.navItems] ?? current.label
  const matches = query.trim()
    ? navItems.filter((n) => {
        const local = t.navItems[n.path as keyof typeof t.navItems] ?? n.label
        return n.label.toLowerCase().includes(query.toLowerCase()) || local.toLowerCase().includes(query.toLowerCase())
      })
    : []

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-ink/10 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onOpenMobile} className="rounded-xl p-2 hover:bg-sage/25 lg:hidden" aria-label="Open menu">
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-ink/50">
            <Link to="/dashboard" className="hover:underline">AgriSense-AI</Link>
            {current.path !== '/dashboard' && (
              <>
                <ChevronRight size={12} />
                <span className="truncate">{currentTitle}</span>
              </>
            )}
          </nav>
          <p className="truncate font-display text-base font-bold text-ink">{currentTitle}</p>
        </div>
      </div>

      {/* Quick search across modules */}
      <div className="relative hidden max-w-xs flex-1 md:block">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
          placeholder={t.common.searchPlaceholder}
          className="w-full rounded-xl border border-ink/15 bg-white py-1.5 pl-9 pr-3 text-xs text-ink placeholder:text-ink/40 focus:border-forest focus:outline-none"
        />
        {searchFocused && matches.length > 0 && (
          <div className="absolute left-0 right-0 top-10 z-30 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-elevated">
            {matches.slice(0, 6).map((m) => (
              <button
                key={m.path}
                type="button"
                onMouseDown={() => {
                  navigate(m.path)
                  setQuery('')
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-ink hover:bg-sage-light"
              >
                <m.icon size={14} className="text-forest" />
                <span>{t.navItems[m.path as keyof typeof t.navItems] ?? m.label}</span>
                <span className="ml-auto text-[10px] text-ink/45">{t.navGroups[m.group]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full bg-lime/45 px-3 py-1 text-[11px] font-semibold text-forest xl:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-forest" /> {t.common.demoMode}
        </span>

        {/* Language selector */}
        <label className="inline-flex items-center gap-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1.5 text-xs font-medium text-ink">
          <Globe size={13} className="text-forest" />
          <select
            aria-label="Language"
            value={settings.language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="bg-transparent text-xs font-medium focus:outline-none"
          >
            <option value="en">EN</option>
            <option value="ta">தமிழ்</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>

        {/* Notifications popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative rounded-xl border border-ink/15 bg-white p-2 hover:bg-sage-light"
            aria-label="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-clay text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-11 z-30 w-80 rounded-2xl border border-ink/10 bg-white p-3 shadow-elevated">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-ink">{t.common.recentAlerts}</span>
                <button type="button" onClick={markAllRead} className="text-[11px] font-medium text-forest hover:underline">
                  {t.common.markAllRead}
                </button>
              </div>
              <div className="max-h-60 space-y-2 overflow-y-auto">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n.id} className={`rounded-xl p-2.5 text-xs ${n.read ? 'bg-ivory/60' : 'bg-sage-light'}`}>
                    <p className="font-semibold text-ink">{n.title}</p>
                    <p className="mt-0.5 text-ink/65">{n.message}</p>
                    <p className="mt-1 text-[10px] text-ink/45">{n.time}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/dashboard/notifications"
                onClick={() => setNotifOpen(false)}
                className="mt-2 block rounded-lg bg-forest py-1.5 text-center text-xs font-semibold text-white hover:bg-pine"
              >
                {t.common.viewAllNotifications}
              </Link>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((v) => !v)
              setNotifOpen(false)
            }}
            className="flex items-center gap-2 rounded-xl border border-ink/15 bg-white py-1 pl-1.5 pr-2.5 text-xs font-medium hover:bg-sage-light"
            title={authUser?.email || settings.farmerName}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest text-white">
              <User size={14} />
            </span>
            <span className="hidden max-w-[95px] truncate sm:inline">
              {(authUser?.farmerName || settings.farmerName).split(' ')[0]}
            </span>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-ink/10 bg-white p-3 shadow-elevated">
              <div className="border-b border-ink/10 pb-2.5">
                <p className="truncate text-xs font-bold text-ink">{authUser?.farmerName || settings.farmerName}</p>
                <p className="truncate text-[11px] text-ink/55">{authUser?.email || settings.email}</p>
                <span className="mt-1.5 inline-block rounded-full bg-sage-light px-2 py-0.5 text-[10px] font-semibold text-forest">
                  {isAuthenticated
                    ? authUser?.authProvider === 'google'
                      ? t.common.googleAccount
                      : t.common.registeredAccount
                    : t.common.guestDemo}
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <Link
                  to="/dashboard/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-sage-light"
                >
                  <SettingsIcon size={14} className="text-forest" /> {t.common.profileSettings}
                </Link>
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setUserMenuOpen(false)
                      navigate('/login')
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-clay hover:bg-clay/10"
                  >
                    <LogOut size={14} /> {t.common.signOut}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-forest hover:bg-sage-light"
                  >
                    <LogIn size={14} /> {t.common.signInGoogle}
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
