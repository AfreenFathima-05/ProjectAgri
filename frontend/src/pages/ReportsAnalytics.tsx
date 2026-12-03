import { useState } from 'react'
import { Download } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import tomatoLeavesImg from '../assets/crop-tomato-leaves.jpg'
import { cropData, environmentSeries, waterData } from '../data/mockData'
import {
  exportReportCsvApi,
  getIrrigationReportApi,
  getSoilReportApi,
  getSummaryReportApi,
  getWaterReportApi,
} from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import LoadingState from '../components/ui/LoadingState'
import ChartCard from '../components/ui/ChartCard'
import StatusBadge from '../components/ui/StatusBadge'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

type ReportTab = 'soil' | 'crop' | 'irrigation' | 'environment'

export default function ReportsAnalytics() {
  const { pushToast, isBackendSession } = useAppContext()
  const t = useT()
  const [tab, setTab] = useState<ReportTab>('soil')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const qs = (() => {
    const p = new URLSearchParams()
    if (startDate) p.set('startDate', startDate)
    if (endDate) p.set('endDate', endDate)
    const str = p.toString()
    return str ? `?${str}` : ''
  })()

  const { data, loading } = useAsync(async () => {
    if (!isBackendSession) {
      return { mode: 'guest' as const, summary: null, soil: [], irrigation: [], water: [] }
    }
    const [summaryRes, soilRes, irrRes, waterRes] = await Promise.all([
      getSummaryReportApi(),
      getSoilReportApi(qs),
      getIrrigationReportApi(qs),
      getWaterReportApi(qs),
    ])
    return {
      mode: 'live' as const,
      summary: summaryRes.data,
      soil: soilRes.data,
      irrigation: irrRes.data,
      water: waterRes.data,
    }
  }, [isBackendSession, qs])

  if (loading || !data) return <LoadingState />

  const getRows = () => {
    if (data.mode === 'live') {
      if (tab === 'soil') {
        return data.soil.map((r) => ({
          Date: new Date(r.recordedAt).toLocaleString(),
          Metric: 'Soil Reading',
          Value: `${r.moisture}% VWC · ${r.temperature}°C`,
          Secondary: `pH ${r.ph} · EC ${r.ec} dS/m`,
          Status: r.moisture >= 45 ? 'Optimal' : 'Low',
        }))
      }
      if (tab === 'irrigation') {
        return data.irrigation.map((i) => ({
          Date: new Date(i.createdAt).toLocaleString(),
          Metric: i.zone,
          Value: `${i.action} (${i.durationMin} min)`,
          Secondary: `${i.commandStatus} · ${i.waterEstimateL} L`,
          Status: i.mode,
        }))
      }
      if (tab === 'crop') {
        return data.water.map((w) => ({
          Date: new Date(w.recordedAt).toLocaleString(),
          Metric: w.zone,
          Value: `${w.litres} L`,
          Secondary: `Baseline ${w.baselineLitres} L · ${w.mode}`,
          Status: 'Water Log',
        }))
      }
      return data.soil.map((r) => ({
        Date: new Date(r.recordedAt).toLocaleString(),
        Metric: 'Microclimate',
        Value: `${r.temperature}°C · ${r.humidity}% RH`,
        Secondary: `${r.lightLux || 0} lux · ${r.rainfallMm || 0} mm`,
        Status: 'Recorded',
      }))
    }

    if (tab === 'soil') {
      return cropData.soilHistory.map((r) => ({
        Date: r.day,
        Metric: 'Soil Moisture / pH',
        Value: `${r.moisture}% VWC · ${r.temp}°C`,
        Secondary: `pH ${r.ph} · EC ${r.ec} dS/m`,
        Status: r.moisture >= 45 ? 'Optimal' : 'Low',
      }))
    }
    if (tab === 'crop') {
      return cropData.zoneStress.map((z) => ({
        Date: 'Cycle Day 52',
        Metric: z.zone,
        Value: `${z.moisture}% VWC`,
        Secondary: z.stressLevel,
        Status: z.status.toUpperCase(),
      }))
    }
    if (tab === 'irrigation') {
      return waterData.history.map((h) => ({
        Date: h.date,
        Metric: h.zone,
        Value: `${h.litres} L (${h.durationMin} min)`,
        Secondary: h.mode,
        Status: 'Logged',
      }))
    }
    return environmentSeries.map((e) => ({
      Date: e.time,
      Metric: 'Microclimate',
      Value: `${e.temp}°C · ${e.humidity}% RH`,
      Secondary: `${e.lightLux} lux · ${e.rainfallMm} mm`,
      Status: 'Recorded',
    }))
  }

  const rows = getRows()
  const chartSeries =
    data.mode === 'live'
      ? tab === 'irrigation'
        ? data.irrigation.map((i) => ({ label: i.zone, value: i.waterEstimateL }))
        : tab === 'crop'
          ? data.water.map((w) => ({ label: w.zone, value: w.litres }))
          : data.soil.slice().reverse().map((r) => ({
              label: new Date(r.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              value: tab === 'environment' ? r.temperature : r.moisture,
            }))
      : tab === 'soil'
        ? cropData.soilHistory.map((d) => ({ label: d.day, value: d.moisture }))
        : tab === 'crop'
          ? cropData.zoneStress.map((z) => ({ label: z.zone, value: z.moisture }))
          : tab === 'irrigation'
            ? waterData.daily.map((d) => ({ label: d.day, value: d.used }))
            : environmentSeries.map((e) => ({ label: e.time, value: e.temp }))

  const exportCsv = async () => {
    if (isBackendSession) {
      const apiType: 'soil' | 'irrigation' | 'water' =
        tab === 'irrigation' ? 'irrigation' : tab === 'crop' ? 'water' : 'soil'
      try {
        const csvText = await exportReportCsvApi(apiType, qs)
        const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `agrisense-${apiType}-report.csv`
        link.click()
        URL.revokeObjectURL(url)
        pushToast(`Downloaded ${apiType} CSV from backend`)
        return
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'CSV export failed', 'warning')
        return
      }
    }

    const headers = Object.keys(rows[0] ?? {})
    const csvLines = [
      headers.join(','),
      ...rows.map((row) => headers.map((h) => `"${String(row[h as keyof typeof row]).replace(/"/g, '""')}"`).join(',')),
    ]
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `agrisense-${tab}-report.csv`
    link.click()
    URL.revokeObjectURL(url)
    pushToast(`Exported ${tab} report CSV`)
  }

  return (
    <>
      <PageHeader
        title={t.pages.reportsTitle}
        description={t.pages.reportsDesc}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" aria-label="Start date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-field w-auto py-1.5 text-xs" />
            <input type="date" aria-label="End date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-field w-auto py-1.5 text-xs" />
            <button type="button" onClick={exportCsv} className="btn-primary py-2 text-xs">
              <Download size={14} /> {t.common.exportCsv}
            </button>
          </div>
        }
      />

      <PageVisualBanner
        imageSrc={tomatoLeavesImg}
        imageAlt="Healthy tomato foliage and fruiting vines"
        badge={isBackendSession ? 'MongoDB Reports API (/api/reports)' : 'Seasonal Telemetry Archive (Demo)'}
        title={data.summary ? `${data.summary.readingsCount} Readings · ${data.summary.irrigationsCount} Decisions · ${data.summary.totalWaterUsedL} L Used` : 'Downloadable Agricultural Reports'}
        subtitle="Filter soil, water, irrigation, or environmental summaries by date and export CSV snapshots."
        heightClass="min-h-[160px]"
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Reports and CSV exports query live MongoDB collections (/api/reports/summary, /soil, /irrigation, /water, /export).'
            : 'Guest preview mode. Sign in to generate and download CSV reports from MongoDB.'}
        </DemoNote>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {([
          { id: 'soil', label: 'Soil Health Report' },
          { id: 'crop', label: isBackendSession ? 'Water Usage Report' : 'Crop Health Report' },
          { id: 'irrigation', label: 'Irrigation Report' },
          { id: 'environment', label: 'Environmental Report' },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === item.id ? 'bg-forest text-white' : 'border border-ink/15 bg-white text-ink hover:bg-sage-light'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ChartCard title="Summary Visualization" subtitle={isBackendSession ? 'MongoDB report series' : 'Simulated report series'}>
        <ResponsiveContainer>
          <BarChart data={chartSeries}>
            <CartesianGrid stroke="#13221914" vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} width={40} />
            <Tooltip />
            <Bar dataKey="value" name="Value" fill="#1B6B3A" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <section className="card card-pad mt-5">
        <h2 className="mb-3 font-display text-lg font-bold">Report Table</h2>
        {rows.length === 0 ? (
          <p className="text-xs text-ink/60">No matching report rows for the selected date range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 text-xs text-ink/55">
                <tr><th className="py-2 font-semibold">Date / Window</th><th className="font-semibold">Subject</th><th className="font-semibold">Primary Value</th><th className="font-semibold">Notes</th><th className="font-semibold">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {rows.map((r, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5">{r.Date}</td>
                    <td className="font-medium">{r.Metric}</td>
                    <td className="font-semibold text-forest">{r.Value}</td>
                    <td className="text-ink/65">{r.Secondary}</td>
                    <td><StatusBadge status="good">{r.Status}</StatusBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
