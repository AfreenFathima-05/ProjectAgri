import { useState } from 'react'
import { RotateCcw, Save } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'
import { API_BASE_URL, getEdgeNodeStatus } from '../services/api'
import { defaultSettings } from '../data/mockData'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import type { LanguageCode } from '../types'

export default function Settings() {
  const { settings, updateSettings, pushToast } = useAppContext()
  const { data: edgeNode } = useAsync(getEdgeNodeStatus)
  const [form, setForm] = useState(settings)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings(form)
    pushToast('Preferences saved to localStorage')
  }

  const handleReset = () => {
    setForm(defaultSettings)
    updateSettings(defaultSettings)
    pushToast('Reset preferences to demo defaults', 'info')
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure farmer profile, farm metadata, language, notifications, and 3D display preferences (persisted in localStorage)."
      />
      <div className="mb-5"><DemoNote>Settings persist locally in your browser. Planned backend API target: {API_BASE_URL}</DemoNote></div>

      <form onSubmit={handleSave} className="grid gap-5 lg:grid-cols-2">
        <section className="card card-pad space-y-4">
          <h2 className="font-display text-lg font-bold">User Profile</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-name">Farmer Name</label>
            <input id="set-name" className="input-field" value={form.farmerName} onChange={(e) => setForm({ ...form, farmerName: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="set-email">Email</label>
            <input id="set-email" type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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
              ['diseaseAlerts', 'Simulated leaf disease detection warnings'],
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
          <h2 className="font-display text-lg font-bold">Display & 3D Preferences</h2>
          <label className="flex items-center justify-between rounded-xl bg-ivory px-3.5 py-2.5 text-sm">
            <span>Enable interactive Three.js 3D visualizations</span>
            <input
              type="checkbox"
              checked={form.enable3D}
              onChange={(e) => setForm({ ...form, enable3D: e.target.checked })}
              className="h-4 w-4 accent-forest"
            />
          </label>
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
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button type="button" onClick={handleReset} className="btn text-xs"><RotateCcw size={14} /> Reset Defaults</button>
            <button type="submit" className="btn-primary text-xs"><Save size={14} /> Save Preferences</button>
          </div>
        </section>
      </form>

      {edgeNode && <div className="mt-5"><EdgeAiCard node={edgeNode} /></div>}
    </>
  )
}
