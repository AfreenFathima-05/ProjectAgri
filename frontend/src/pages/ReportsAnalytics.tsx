import { useState } from 'react'
import { Download } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { cropData, environmentSeries, waterData } from '../data/mockData'
import { useAppContext } from '../context/AppContext'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import ChartCard from '../components/ui/ChartCard'
import StatusBadge from '../components/ui/StatusBadge'

type ReportTab = 'soil' | 'crop' | 'irrigation' | 'environment'

export default function ReportsAnalytics() {
  const { pushToast } = useAppContext()
  const [tab, setTab] = useState<ReportTab>('soil')
  const [range, setRange] = useState<'7d' | '14d' | '30d'>('7d')

  const getRows = () => {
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
        Date: 'Current Cycle Day 52',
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
    tab === 'soil'
      ? cropData.soilHistory.map((d) => ({ label: d.day, value: d.moisture }))
      : tab === 'crop'
        ? cropData.zoneStress.map((z) => ({ label: z.zone, value: z.moisture }))
        : tab === 'irrigation'
          ? waterData.daily.map((d) => ({ label: d.day, value: d.used }))
          : environmentSeries.map((e) => ({ label: e.time, value: e.temp }))

  const exportCsv = () => {
    const headers = Object.keys(rows[0] ?? {})
    const csvLines = [
      headers.join(','),
      ...rows.map((row) => headers.map((h) => `"${String(row[h as keyof typeof row]).replace(/"/g, '""')}"`).join(',')),
    ]
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `agrisense-${tab}-report-${range}.csv`
    link.click()
    URL.revokeObjectURL(url)
    pushToast(`Exported ${tab} report CSV (${range})`)
  }

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        description="Generate soil health, crop health, irrigation, and environmental reports with CSV export."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value as '7d' | '14d' | '30d')} className="input-field w-auto py-2 text-xs">
              <option value="7d">Last 7 Days</option>
              <option value="14d">Last 14 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
            <button type="button" onClick={exportCsv} className="btn-primary py-2 text-xs">
              <Download size={14} /> Export CSV
            </button>
          </div>
        }
      />

      <div className="mb-5"><DemoNote>Reports summarize simulated frontend telemetry and mock historical datasets.</DemoNote></div>

      {/* Report Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          { id: 'soil', label: 'Soil Health Report' },
          { id: 'crop', label: 'Crop Health Report' },
          { id: 'irrigation', label: 'Irrigation Report' },
          { id: 'environment', label: 'Environmental Report' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.id ? 'bg-forest text-white' : 'border border-ink/15 bg-white text-ink hover:bg-sage-light'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ChartCard title={`Summary Visualization (${range.toUpperCase()})`} subtitle="Simulated report series">
        <ResponsiveContainer>
          <BarChart data={chartSeries}>
            <CartesianGrid stroke="#17251E1A" vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} width={40} />
            <Tooltip />
            <Bar dataKey="value" name="Value" fill="#123C2D" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <section className="card card-pad mt-5">
        <h2 className="mb-3 font-display text-lg font-bold">Report Table</h2>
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
      </section>
    </>
  )
}
