import React from 'react'
import {
  AreaChart as RechartsAreaChart,
  Area,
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

interface AreaChartProps {
  data: DataPoint[]
  dataKeys: Array<{ key: string; color: string; name?: string }>
  height?: number
  showGrid?: boolean
  showTooltip?: boolean
  stacked?: boolean
  unit?: string
  className?: string
}

const defaultTooltipStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '8px',
  color: '#F1F5F9',
  fontSize: '12px',
}

export function AreaChart({
  data,
  dataKeys,
  height = 200,
  showGrid = true,
  showTooltip = true,
  stacked = false,
  unit,
  className,
}: AreaChartProps) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
              formatter={(value: number, name: string) => [
                unit ? `${value}${unit}` : value,
                name,
              ]}
            />
          )}
          <defs>
            {dataKeys.map(({ key, color }) => (
              <linearGradient
                key={`gradient-${key}`}
                id={`area-gradient-${key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {dataKeys.map(({ key, color, name }) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              name={name || key}
              stroke={color}
              strokeWidth={2}
              fill={`url(#area-gradient-${key})`}
              stackId={stacked ? 'stack' : undefined}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default AreaChart
