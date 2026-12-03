import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, LogIn, LogOut, RotateCcw, Save } from 'lucide-react'
import heroSmartFarmImg from '../assets/hero-smart-farm.jpg'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'
import PageVisualBanner from '../components/visuals/PageVisualBanner'
import { API_BASE_URL, changePasswordApi, getEdgeNodeStatus } from '../services/api'
import { defaultSettings } from '../data/mockData'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import type { LanguageCode } from '../types'

export default function Settings() {
  const { settings, updateSettings, pushToast, authUser, isAuthenticated, isBackendSession, logout } = useAppContext()
  const t = useT()
  const { data: edgeNode } = useAsync(getEdgeNodeStatus)
  const [form, setForm] = useState(settings)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    setForm(settings)
  }, [settings])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateSettings(form, true)
      pushToast(isBackendSession ? 'Preferences saved to MongoDB & localStorage' : 'Preferences saved to localStorage')
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save preferences', 'warning')
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await changePasswordApi({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      pushToast('Password updated successfully')
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Password change failed', 'warning')
    }
  }

  const handleReset = async () => {
    setForm(defaultSettings)
    await updateSettings(defaultSettings, true)
    pushToast('Reset preferences to defaults', 'info')
  }

  return (
    <>
      <PageHeader title={t.pages.settingsTitle} description={t.pages.settingsDesc} />

      <PageVisualBanner
        imageSrc={heroSmartFarmImg}
        imageAlt="North Plot Demo Farm sunrise view"
        badge="Workspace Configuration"
        title={form.farmName}
        subtitle={`${form.farmerName} · ${form.farmLocation} · API: ${API_BASE_URL}`}
        heightClass="min-h-[160px]"
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? `Profile and threshold settings synchronize with MongoDB (/api/users/profile).`
            : `Guest mode saves locally in your browser. Planned API URL: ${API_BASE_URL}`}
        </DemoNote>
      </div>

      <section className="card card-pad mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/55">Authentication Session</p>
          <p className="mt-1 font-display text-lg font-bold text-ink">
            {isAuthenticated && authUser ? `${authUser.farmerName} (${authUser.email})` : 'Guest Demo Session (Not Signed In)'}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <StatusBadge status={isAuthenticated ? 'good' : 'neutral'}>
              {isAuthenticated
                ? authUser?.authProvider === 'google'
                  ? t.common.googleAccount
                  : t.common.registeredAccount
                : t.common.guestDemo}
            </StatusBadge>
            {isBackendSession && <StatusBadge status="info">JWT Active</StatusBadge>}
          </div>
        </div>
        {isAuthenticated ? (
          <button type="button" onClick={logout} className="btn text-xs text-clay">
            <LogOut size={14} /> {t.common.signOut}
          </button>
        ) : (
          <Link to="/login" className="btn-primary text-xs">
            <LogIn size={14} /> {t.common.signInGoogle}
          </Link>
        )}
      </section>

      <form onSubmit={handleSave} className="grid gap-5 lg:grid-cols-2">
        <section className="card card-pad space-y-4">
          <h2 className="font-display text-lg font-bold">User Profile</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-name">Farmer Name</label>
            <input id="set-name" className="input-field" value={form.farmerName} onChange={(e) => setForm({ ...form, farmerName: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-email">Email</label>
            <input id="set-email" type="email" disabled={isBackendSession} className="input-field disabled:opacity-60" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-lang">Advisory Language</label>
            <select id="set-lang" className="input-field" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as LanguageCode })}>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        </section>

        <section className="card card-pad space-y-4">
          <h2 className="font-display text-lg font-bold">Farm Details</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-farm">Farm Name</label>
            <input id="set-farm" className="input-field" value={form.farmName} onChange={(e) => setForm({ ...form, farmName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-loc">Location</label>
              <input id="set-loc" className="input-field" value={form.farmLocation} onChange={(e) => setForm({ ...form, farmLocation: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-area">Area (ha)</label>
              <input id="set-area" type="number" step="0.1" className="input-field" value={form.farmAreaHa} onChange={(e) => setForm({ ...form, farmAreaHa: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-crop">Primary Crop</label>
            <input id="set-crop" className="input-field" value={form.primaryCrop} onChange={(e) => setForm({ ...form, primaryCrop: e.target.value })} />
          </div>
        </section>

        <section className="card card-pad space-y-3">
          <h2 className="font-display text-lg font-bold">Notifications</h2>
          {(
            [
              ['criticalMoisture', 'Critical soil moisture drop alerts'],
              ['diseaseAlerts', 'Leaf disease detection warnings'],
              ['edgeOffline', 'Edge AI gateway offline / low-battery alerts'],
              ['dailySummary', 'Daily morning water conservation digest'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between rounded-xl bg-ivory px-3.5 py-2.5 text-sm">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={form.notifications[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notifications: { ...form.notifications, [key]: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-forest"
              />
            </label>
          ))}
        </section>

        <section className="card card-pad space-y-4">
          <h2 className="font-display text-lg font-bold">Thresholds & Display</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-min">Min Moisture Target (%)</label>
              <input id="set-min" type="number" min={20} max={60} className="input-field" value={form.moistureMin} onChange={(e) => setForm({ ...form, moistureMin: Number(e.target.value) })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-max">Max Moisture Target (%)</label>
              <input id="set-max" type="number" min={50} max={90} className="input-field" value={form.moistureMax} onChange={(e) => setForm({ ...form, moistureMax: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2 pt-4">
            <button type="button" onClick={handleReset} className="btn text-xs"><RotateCcw size={14} /> {t.common.resetDefaults}</button>
            <button type="submit" className="btn-primary text-xs"><Save size={14} /> {t.common.savePreferences}</button>
          </div>
        </section>
      </form>

      {isBackendSession && authUser?.authProvider !== 'google' && (
        <form onSubmit={handlePasswordChange} className="card card-pad mt-5">
          <div className="mb-3 flex items-center gap-2">
            <KeyRound size={16} className="text-forest" />
            <h2 className="font-display text-lg font-bold">Change Password (PUT /api/users/change-password)</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input type="password" required placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input-field" />
            <input type="password" required minLength={6} placeholder="New password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" />
            <button type="submit" className="btn-primary text-xs">Update Password</button>
          </div>
        </form>
      )}

      {edgeNode && <div className="mt-5"><EdgeAiCard node={edgeNode} /></div>}
    </>
  )
}
