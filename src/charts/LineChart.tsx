import React from 'react'
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
} from 'recharts'
import { cn } from '@/lib/utils'

interface DataPoint {
  name: string
  [key: string]: string | number | undefined
}

interface LineChartProps {
  data: DataPoint[]
  dataKey?: string
  secondaryDataKey?: string
  color?: string
  secondaryColor?: string
  height?: number
  showArea?: boolean
  showGrid?: boolean
  showTooltip?: boolean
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

export function LineChart({
  data,
  dataKey = 'value',
  secondaryDataKey,
  color = '#0EA5E9',
  secondaryColor = '#10B981',
  height = 200,
  showArea = true,
  showGrid = true,
  showTooltip = true,
  unit,
  className,
}: LineChartProps) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
          {showArea && (
            <defs>
              <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
          )}
          {showArea && (
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke="transparent"
              fill={`url(#gradient-${dataKey})`}
            />
          )}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          {secondaryDataKey && (
            <Line
              type="monotone"
              dataKey={secondaryDataKey}
              stroke={secondaryColor}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          )}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default LineChart
