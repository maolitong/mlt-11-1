import React from 'react'
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { cn } from '@/lib/utils'

interface DataPoint {
  name: string
  [key: string]: string | number | undefined
}

interface BarChartProps {
  data: DataPoint[]
  dataKey?: string
  color?: string
  height?: number
  showGrid?: boolean
  showTooltip?: boolean
  unit?: string
  radius?: number
  className?: string
}

const defaultTooltipStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '8px',
  color: '#F1F5F9',
  fontSize: '12px',
}

export function BarChart({
  data,
  dataKey = 'value',
  color = '#0EA5E9',
  height = 200,
  showGrid = true,
  showTooltip = true,
  unit,
  radius = 4,
  className,
}: BarChartProps) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          )}
          <XAxis
            dataKey="name"
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => unit ? `${value}${unit}` : value}
          />
          {showTooltip && (
            <Tooltip
              contentStyle={defaultTooltipStyle}
              formatter={(value: number) => [
                unit ? `${value}${unit}` : value,
                dataKey,
              ]}
            />
          )}
          <defs>
            <linearGradient id={`bar-gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={1} />
              <stop offset="100%" stopColor={color} stopOpacity={0.5} />
            </linearGradient>
          </defs>
          <Bar
            dataKey={dataKey}
            fill={`url(#bar-gradient-${dataKey})`}
            radius={[radius, radius, 0, 0]}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default BarChart
