import React from 'react'
import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { cn } from '@/lib/utils'

interface DataPoint {
  x: number
  y: number
  [key: string]: string | number
}

interface ScatterChartProps {
  data: DataPoint[]
  xKey?: string
  yKey?: string
  color?: string
  height?: number
  showGrid?: boolean
  showTooltip?: boolean
  xLabel?: string
  yLabel?: string
  className?: string
}

const defaultTooltipStyle = {
  backgroundColor: '#1E293B',
  border: '1px solid #334155',
  borderRadius: '8px',
  color: '#F1F5F9',
  fontSize: '12px',
}

export function ScatterChart({
  data,
  xKey = 'x',
  yKey = 'y',
  color = '#0EA5E9',
  height = 200,
  showGrid = true,
  showTooltip = true,
  xLabel,
  yLabel,
  className,
}: ScatterChartProps) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          )}
          <XAxis
            type="number"
            dataKey={xKey}
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            label={xLabel ? { value: xLabel, position: 'bottom', fill: '#64748B', fontSize: 11 } : undefined}
          />
          <YAxis
            type="number"
            dataKey={yKey}
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            label={yLabel ? { value: yLabel, angle: -90, position: 'insideLeft', fill: '#64748B', fontSize: 11 } : undefined}
          />
          {showTooltip && (
            <Tooltip
              contentStyle={defaultTooltipStyle}
              cursor={{ strokeDasharray: '3 3' }}
            />
          )}
          <Scatter
            name="数据点"
            data={data}
            fill={color}
            fillOpacity={0.6}
          />
        </RechartsScatterChart>
      </ResponsiveContainer>
    </div>
  )
}

export default ScatterChart
