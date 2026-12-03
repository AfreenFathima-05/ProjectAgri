import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { WaterPoint } from '../../types'
import ChartCard from '../ui/ChartCard'

interface Props {
  title: string
  subtitle?: string
  data: WaterPoint[]
  showBaseline?: boolean
  className?: string
}

/** Reusable daily water usage bar chart, optionally comparing against a baseline. */
export default function WaterUsageChart({ title, subtitle, data, showBaseline = false, className = '' }: Props) {
  return (
    <ChartCard className={className} title={title} subtitle={subtitle}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid stroke="#1C24201A" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} width={40} />
          <Tooltip />
          {showBaseline && <Legend />}
          {showBaseline && <Bar dataKey="baseline" name="Baseline (L)" fill="#DCE5D8" radius={[4, 4, 0, 0]} />}
          <Bar dataKey="used" name="Used (L)" fill="#1F5A38" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
