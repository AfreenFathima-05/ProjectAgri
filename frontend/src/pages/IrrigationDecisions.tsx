import { useState } from 'react'
import { CalendarPlus, CheckCircle2, Droplets, Pause, Play, Sparkles } from 'lucide-react'
import dripIrrigationImg from '../assets/drip-irrigation-flow.jpg'
import { edgeNode } from '../data/mockData'
import {
  evaluateIrrigationApi,
  getFarmsApi,
  getFieldsApi,
  getIrrigationPageData,
  getIrrigationsApi,
  sendIrrigationCommandApi,
  updateIrrigationScheduleApi,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { fmtL, moistureStatus } from '../utils/format'
import { useT } from '../utils/i18n'
import type { Decision, IrrigationSchedule } from '../types'
import PageHeader from '../components/ui/PageHeader'
import LoadingState from '../components/ui/LoadingState'
import DemoNote from '../components/ui/DemoNote'
import EmptyState from '../components/ui/EmptyState'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import EdgeAiCard from '../components/dashboard/EdgeAiCard'
import IrrigationDecisionCard from '../components/irrigation/IrrigationDecisionCard'
import DecisionHistory from '../components/irrigation/DecisionHistory'

export default function IrrigationDecisions() {
  const { demoIrrigationActive, setDemoIrrigationActive, irrigationMode, setIrrigationMode, pushToast, isBackendSession } = useAppContext()
  const t = useT()
  const [selectedId, setSelectedId] = useState<string>('')
  const [guestSchedules, setGuestSchedules] = useState<IrrigationSchedule[] | null>(null)

  // Evaluate form
  const [evalZone, setEvalZone] = useState('Zone A3')
  const [evalMoisture, setEvalMoisture] = useState(38)
  const [evalTemp, setEvalTemp] = useState(30)

  // Schedule form
  const [newTime, setNewTime] = useState('06:30')
  const [newDays, setNewDays] = useState('Daily')

  const { data, loading, reload } = useAsync(async () => {
    if (!isBackendSession) {
      const demo = await getIrrigationPageData()
      return {
        mode: 'guest' as const,
        farms: [] as { _id: string; name: string }[],
        fields: [] as { _id: string; name: string; moisture: number }[],
        decisions: demo.decisions,
        rawIrrigations: [] as { _id: string; commandStatus: string; schedule: { time: string; days: string; active: boolean } }[],
        healthySensors: demo.healthySensors,
        totalSensors: demo.totalSensors,
        waterRequirementMmPerDay: demo.waterRequirementMmPerDay,
        waterReceivedMmToday: demo.waterReceivedMmToday,
        schedules: demo.schedules,
      }
    }

    const [irrRes, farmsRes, fieldsRes] = await Promise.all([
      getIrrigationsApi(),
      getFarmsApi(),
      getFieldsApi(),
    ])

    const mappedDecisions: Decision[] = irrRes.data.map((i) => ({
      id: i._id,
      time: new Date(i.createdAt).toLocaleString(),
      zone: i.zone,
      action: i.action,
      durationMin: i.durationMin,
      waterEstimateL: i.waterEstimateL,
      confidence: i.confidence,
      moisture: i.moistureAtDecision,
      edgeLatencyMs: i.edgeLatencyMs,
      reasons: i.reasons,
      factors: i.factors,
    }))

    const mappedSchedules: IrrigationSchedule[] = irrRes.data.map((i) => ({
      id: i._id,
      zone: i.zone,
      time: i.schedule?.time || '06:30',
      durationMin: i.durationMin,
      days: i.schedule?.days || 'Daily',
      active: Boolean(i.schedule?.active),
    }))

    return {
      mode: 'live' as const,
      farms: farmsRes.data.map((f) => ({ _id: f._id, name: f.name })),
      fields: fieldsRes.data.map((f) => ({ _id: f._id, name: f.name, moisture: f.moisture })),
      decisions: mappedDecisions,
      rawIrrigations: irrRes.data.map((i) => ({ _id: i._id, commandStatus: i.commandStatus, schedule: i.schedule })),
      healthySensors: irrRes.meta?.healthySensors ?? 0,
      totalSensors: irrRes.meta?.totalSensors ?? 0,
      waterRequirementMmPerDay: 5.2,
      waterReceivedMmToday: 4.4,
      schedules: mappedSchedules,
    }
  }, [isBackendSession])

  if (loading || !data) return <LoadingState />

  const d = data.decisions.find((item) => item.id === selectedId) ?? data.decisions[0]
  const rawSelected = d ? data.rawIrrigations.find((r) => r._id === d.id) : undefined
  const isFlowActive = isBackendSession
    ? rawSelected?.commandStatus === 'ON_SIMULATED'
    : demoIrrigationActive

  const activeSchedules = isBackendSession ? data.schedules : (guestSchedules ?? data.schedules)
  const sensorPct = data.totalSensors > 0 ? Math.round((data.healthySensors / data.totalSensors) * 100) : 100

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isBackendSession) {
      pushToast('Sign in to save irrigation evaluations to MongoDB', 'info')
      return
    }
    const farmId = data.farms[0]?._id
    if (!farmId) {
      pushToast('Create a farm in Digital Field first', 'warning')
      return
    }
    const matchedField = data.fields.find((f) => f.name === evalZone)
    try {
      const res = await evaluateIrrigationApi({
        farm: farmId,
        field: matchedField?._id,
        zone: evalZone,
        moisture: Number(evalMoisture),
        temperature: Number(evalTemp),
        mode: irrigationMode,
      })
      setSelectedId(res.data._id)
      pushToast(`Evaluated ${res.data.action} for ${res.data.zone}`)
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Evaluation failed', 'warning')
    }
  }

  const handleCommand = async (cmd: 'ON_SIMULATED' | 'OFF') => {
    if (!isBackendSession || !d) {
      setDemoIrrigationActive(cmd === 'ON_SIMULATED')
      pushToast(cmd === 'ON_SIMULATED' ? 'Started simulated demo flow' : 'Stopped simulated demo flow', cmd === 'ON_SIMULATED' ? 'success' : 'warning')
      return
    }
    try {
      const res = await sendIrrigationCommandApi(d.id, {
        command: cmd,
        manualOverride: irrigationMode === 'manual',
      })
      pushToast(res.message, cmd === 'ON_SIMULATED' ? 'success' : 'warning')
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Command failed', 'warning')
    }
  }

  const handleScheduleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isBackendSession || !d) {
      if (d) {
        const created: IrrigationSchedule = {
          id: `sch-${Date.now()}`,
          zone: d.zone,
          time: newTime,
          durationMin: d.durationMin || 15,
          days: newDays,
          active: true,
        }
        setGuestSchedules([created, ...activeSchedules])
        pushToast(`Added demo schedule for ${d.zone} at ${newTime}`)
      }
      return
    }
    try {
      await updateIrrigationScheduleApi(d.id, { time: newTime, days: newDays, active: true })
      pushToast(`Saved schedule (${newTime} · ${newDays}) to MongoDB`)
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Schedule update failed', 'warning')
    }
  }

  const toggleSchedule = async (sch: IrrigationSchedule) => {
    if (!isBackendSession) {
      setGuestSchedules(activeSchedules.map((s) => (s.id === sch.id ? { ...s, active: !s.active } : s)))
      return
    }
    try {
      await updateIrrigationScheduleApi(sch.id, { active: !sch.active })
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Schedule toggle failed', 'warning')
    }
  }

  return (
    <>
      <PageHeader title={t.pages.irrigationTitle} description={t.pages.irrigationDesc} />
      <div className="mb-5">
        <DemoNote>
          <strong>Software Simulation Only:</strong> Commands ({isBackendSession ? 'POST /api/irrigation/:id/command' : 'Demo'}) are persisted as simulated states with safe default-off behavior—no physical valves are actuated.
        </DemoNote>
      </div>

      {isBackendSession && (
        <form onSubmit={handleEvaluate} className="card card-pad mb-5">
          <h2 className="mb-3 font-display text-base font-bold">Evaluate Irrigation Decision (POST /api/irrigation/evaluate)</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <select aria-label="Zone" value={evalZone} onChange={(e) => setEvalZone(e.target.value)} className="input-field py-2 text-xs">
              {(data.fields.length > 0 ? data.fields.map((f) => f.name) : ['Zone A1', 'Zone A2', 'Zone A3', 'Zone B1']).map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            <input type="number" min={0} max={100} value={evalMoisture} onChange={(e) => setEvalMoisture(Number(e.target.value))} placeholder="Moisture %" className="input-field py-2 text-xs" />
            <input type="number" min={0} max={55} value={evalTemp} onChange={(e) => setEvalTemp(Number(e.target.value))} placeholder="Temp °C" className="input-field py-2 text-xs" />
            <button type="submit" disabled={data.farms.length === 0} className="btn-primary py-2 text-xs disabled:opacity-50">
              <Sparkles size={14} /> Evaluate & Save
            </button>
          </div>
        </form>
      )}

      {!d ? (
        <EmptyState title="No irrigation decisions in MongoDB" text="Evaluate a zone decision above to generate explainable recommendations and valve simulation controls." />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="card relative min-h-[300px] overflow-hidden lg:col-span-7">
              <img src={dripIrrigationImg} alt="Precision drip irrigation emitter releasing water onto dark soil" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#134E2B]/90 via-[#1B6B3A]/35 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                    <Droplets size={14} className="text-lime" /> {d.zone} Precision Drip Line
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${isFlowActive ? 'bg-lime text-ink' : 'bg-white/20 text-white'}`}>
                    {isFlowActive ? 'ON_SIMULATED' : rawSelected?.commandStatus || 'Standby (OFF)'}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-lime">Target Flow Profile (Simulated)</p>
                  <h2 className="mt-1 font-display text-2xl font-bold">
                    {d.action} {d.zone}{d.durationMin > 0 ? ` · ${d.durationMin} min (${fmtL(d.waterEstimateL)})` : ''}
                  </h2>
                  <p className="mt-1 text-xs text-white/80">
                    Activating ON_SIMULATED logs water usage to MongoDB without operating physical hardware.
                  </p>
                </div>
              </div>
            </div>

            <section className="card card-pad flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">Simulated Valve Control</h2>
                  <StatusBadge status={isFlowActive ? 'info' : 'neutral'}>
                    {isFlowActive ? 'ON_SIMULATED' : 'OFF (Safe Default)'}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-xs text-ink/60">Switch between automatic and manual override modes.</p>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-ivory p-1.5">
                  <button
                    type="button"
                    onClick={() => setIrrigationMode('auto')}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      irrigationMode === 'auto' ? 'bg-forest text-white shadow-sm' : 'text-ink/70 hover:text-ink'
                    }`}
                  >
                    Automatic Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setIrrigationMode('manual')}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      irrigationMode === 'manual' ? 'bg-forest text-white shadow-sm' : 'text-ink/70 hover:text-ink'
                    }`}
                  >
                    Manual Override
                  </button>
                </div>

                <div className="mt-4 flex gap-3">
                  <button type="button" onClick={() => handleCommand('ON_SIMULATED')} className="btn-primary flex-1 text-xs">
                    <Play size={14} /> Start Simulated
                  </button>
                  <button type="button" onClick={() => handleCommand('OFF')} className="btn flex-1 text-xs">
                    <Pause size={14} /> Safe Stop (OFF)
                  </button>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-ink/10 pt-4 text-xs">
                <div><dt className="text-ink/55">Sensor Reliability</dt><dd className="mt-0.5 text-sm font-bold">{sensorPct}% ({data.healthySensors}/{data.totalSensors})</dd></div>
                <div><dt className="text-ink/55">Moisture at Decision</dt><dd className="mt-0.5 text-sm font-bold">{d.moisture}%</dd></div>
              </dl>
            </section>
          </div>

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
                <StatusBadge status={moistureStatus(d.moisture)}>Explainable Rule Logic</StatusBadge>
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

          <div className="mt-5 grid gap-4 lg:grid-cols-12">
            <section className="card card-pad lg:col-span-5">
              <h2 className="font-display text-lg font-bold">Irrigation Schedules</h2>
              <form onSubmit={handleScheduleSave} className="mt-3 grid grid-cols-2 gap-2">
                <input aria-label="Schedule time" type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="input-field py-2 text-xs" />
                <input aria-label="Schedule days" placeholder="Daily" value={newDays} onChange={(e) => setNewDays(e.target.value)} className="input-field py-2 text-xs" />
                <button type="submit" className="btn-primary col-span-2 py-2 text-xs">
                  <CalendarPlus size={14} /> Update Schedule for {d.zone}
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
                      onClick={() => toggleSchedule(sch)}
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
        </>
      )}

      <div className="mt-5">
        <EdgeAiCard node={edgeNode} />
      </div>
    </>
  )
}
