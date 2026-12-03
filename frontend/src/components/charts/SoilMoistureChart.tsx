import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '../../types'
import ChartCard from '../ui/ChartCard'

interface Props {
  title: string
  subtitle?: string
  data: TrendPoint[]
  className?: string
}

/** Reusable soil moisture trend chart with 45-65% comfort band indicator. */
export default function SoilMoistureChart({ title, subtitle, data, className = '' }: Props) {
  const gradientId = useId()
  return (
    <ChartCard className={className} title={title} subtitle={subtitle}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1F5A38" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#1F5A38" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1C24201A" vertical={false} />
          <ReferenceArea y1={45} y2={65} fill="#DCE5D8" fillOpacity={0.35} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis domain={[20, 75]} tickLine={false} axisLine={false} fontSize={12} width={32} />
          <Tooltip />
          <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#1F5A38" strokeWidth={2} fill={`url(#${gradientId})`} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
