import { lazy, useState } from 'react'
import { CalendarPlus, CheckCircle2, Droplets, Pause, Play } from 'lucide-react'
import { getIrrigationPageData } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'
import IrrigationDecisionCard from '../components/irrigation/IrrigationDecisionCard'
import DecisionHistory from '../components/irrigation/DecisionHistory'
import SceneWrapper from '../components/three/SceneWrapper'
import { fmtL, moistureStatus } from '../utils/format'
import type { IrrigationSchedule } from '../types'

const IrrigationFlow3D = lazy(() => import('../components/three/IrrigationFlow3D'))

export default function IrrigationDecisions() {
  const { data, loading } = useAsync(getIrrigationPageData)
  const { demoIrrigationActive, setDemoIrrigationActive, irrigationMode, setIrrigationMode, pushToast } = useAppContext()
  const [selectedId, setSelectedId] = useState<string>('d1')
  const [schedules, setSchedules] = useState<IrrigationSchedule[] | null>(null)
  const [newZone, setNewZone] = useState('Zone A2')
  const [newTime, setNewTime] = useState('07:00')
  const [newDuration, setNewDuration] = useState(15)

  if (loading || !data) return <LoadingState />

  const activeSchedules = schedules ?? data.schedules
  const d = data.decisions.find((item) => item.id === selectedId) ?? data.decisions[0]
  const sensorPct = Math.round((data.healthySensors / data.totalSensors) * 100)
  const waterPct = Math.round((data.waterReceivedMmToday / data.waterRequirementMmPerDay) * 100)

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault()
    const created: IrrigationSchedule = {
      id: `sch-${Date.now()}`,
      zone: newZone,
      time: newTime,
      durationMin: Number(newDuration) || 15,
      days: irrigationMode === 'auto' ? 'Auto Edge AI' : 'Manual Schedule',
      active: true,
    }
    setSchedules([created, ...activeSchedules])
    pushToast(`Added demo schedule for ${newZone} at ${newTime}`)
  }

  const toggleSchedule = (id: string) => {
    setSchedules(activeSchedules.map((s) => (s.id === id ? { ...s, active: !s.active } : s)))
  }

  return (
    <>
      <PageHeader
        title="Irrigation Decisions"
        description="Precision irrigation control simulation, schedules, 3D animated water flow, and explainable Edge AI reasoning."
      />
      <div className="mb-5">
        <DemoNote>
          <strong>Frontend Simulation Only:</strong> Start/Stop controls, modes, and 3D flow visualize demo logic—no physical valves or pumps are controlled.
        </DemoNote>
      </div>

      {/* 3D Animated Water Flow + Demo Control Panel */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SceneWrapper
            title={`3D Drip Pipeline Visualization · ${d.zone}`}
            subtitle={demoIrrigationActive ? 'Simulated water flow active along drip laterals' : 'Valve paused in standby'}
            heightClass="h-[320px] sm:h-[360px]"
            fallback={
              <div className="flex flex-col items-center justify-center rounded-xl bg-sage-light p-8 text-center">
                <Droplets size={32} className={demoIrrigationActive ? 'text-sky-600' : 'text-ink/40'} />
                <p className="mt-2 font-semibold">{d.zone} Pipeline · {demoIrrigationActive ? 'Demo Flow Active' : 'Standby'}</p>
              </div>
            }
          >
            <IrrigationFlow3D active={demoIrrigationActive} zoneName={d.zone} />
          </SceneWrapper>
        </div>

        <section className="card card-pad flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Demo Valve Control</h2>
              <StatusBadge status={demoIrrigationActive ? 'info' : 'neutral'}>
                {demoIrrigationActive ? 'Simulated Flow ON' : 'Standby'}
              </StatusBadge>
            </div>
            <p className="mt-1 text-xs text-ink/60">Switch between Edge AI automatic scheduling and manual demo testing.</p>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-ivory p-1.5">
              <button
                type="button"
                onClick={() => {
                  setIrrigationMode('auto')
                  pushToast('Switched to Automatic Edge AI demo mode', 'info')
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  irrigationMode === 'auto' ? 'bg-forest text-white shadow-sm' : 'text-ink/70 hover:text-ink'
                }`}
              >
                Automatic Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setIrrigationMode('manual')
                  pushToast('Switched to Manual demo control mode', 'info')
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  irrigationMode === 'manual' ? 'bg-forest text-white shadow-sm' : 'text-ink/70 hover:text-ink'
                }`}
              >
                Manual Mode
              </button>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setDemoIrrigationActive(true)
                  pushToast(`Started simulated irrigation in ${d.zone}`)
                }}
                className="btn-primary flex-1 text-xs"
              >
                <Play size={14} /> Start Demo Flow
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoIrrigationActive(false)
                  pushToast('Stopped simulated irrigation flow', 'warning')
                }}
                className="btn flex-1 text-xs"
              >
                <Pause size={14} /> Stop Demo Flow
              </button>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-ink/10 pt-4 text-xs">
            <div><dt className="text-ink/55">Sensor Reliability</dt><dd className="mt-0.5 text-sm font-bold">{sensorPct}% ({data.healthySensors}/{data.totalSensors})</dd></div>
            <div><dt className="text-ink/55">Crop Water Need</dt><dd className="mt-0.5 text-sm font-bold">{data.waterReceivedMmToday} / {data.waterRequirementMmPerDay} mm ({waterPct}%)</dd></div>
          </dl>
        </section>
      </div>

      {/* Recommendation + Explainable Factors */}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <IrrigationDecisionCard decision={d} title={d.id === data.decisions[0].id ? 'Latest recommendation' : 'Selected decision'} />
        <section className="card card-pad lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold">Why was this decision made?</h2>
              <p className="text-xs text-ink/60">
                Action: <strong>{d.action} {d.zone}{d.durationMin > 0 ? ` for ${d.durationMin} min (~${fmtL(d.waterEstimateL)})` : ''}</strong> · Moisture {d.moisture}%
              </p>
            </div>
            <StatusBadge status={moistureStatus(d.moisture)}>Explainable AI (Demo)</StatusBadge>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <ul className="space-y-2.5">
              {d.reasons.map((r) => (
                <li key={r} className="flex items-start gap-2.5 text-sm text-ink/80">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-forest" />
                  {r}
                </li>
              ))}
            </ul>
            <div className="space-y-2.5 rounded-xl bg-ivory p-3.5">
              {d.factors.map((f) => (
                <div key={f.label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold">{f.label}</span>
                    <span className="font-bold text-forest">{f.weightPct}%</span>
                  </div>
                  <Meter value={f.weightPct} status={f.status} label={f.label} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Scheduling Form & Decision History */}
      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <section className="card card-pad lg:col-span-5">
          <h2 className="font-display text-lg font-bold">Irrigation Schedules (Demo)</h2>
          <form onSubmit={handleAddSchedule} className="mt-3 grid grid-cols-3 gap-2">
            <select aria-label="Schedule zone" value={newZone} onChange={(e) => setNewZone(e.target.value)} className="input-field py-2 text-xs">
              {['Zone A1', 'Zone A2', 'Zone A3', 'Zone B1', 'Zone B2', 'Zone B3'].map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
            <input aria-label="Schedule time" type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="input-field py-2 text-xs" />
            <input aria-label="Duration minutes" type="number" min={5} max={60} value={newDuration} onChange={(e) => setNewDuration(Number(e.target.value))} className="input-field py-2 text-xs" />
            <button type="submit" className="btn-primary col-span-3 py-2 text-xs">
              <CalendarPlus size={14} /> Add Demo Schedule
            </button>
          </form>
          <ul className="mt-4 divide-y divide-ink/10">
            {activeSchedules.map((sch) => (
              <li key={sch.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-semibold">{sch.zone} · {sch.time} ({sch.durationMin} min)</p>
                  <p className="text-ink/55">{sch.days}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSchedule(sch.id)}
                  className={`rounded-full px-2.5 py-1 font-semibold ${sch.active ? 'bg-forest text-white' : 'bg-ink/10 text-ink/60'}`}
                >
                  {sch.active ? 'Active' : 'Paused'}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card card-pad lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Decision History</h2>
            <span className="text-xs text-ink/55">Click any row to inspect reasoning</span>
          </div>
          <DecisionHistory decisions={data.decisions} selectedId={d.id} onSelect={setSelectedId} />
        </section>
      </div>

      <div className="mt-5">
        <EdgeAiCard node={data.edgeNode} />
      </div>
    </>
  )
}
