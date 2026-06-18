import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card } from './Card'

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  icon?: React.ReactNode
  trend?: 'up' | 'down' | 'stable'
  trendValue?: string
  trendLabel?: string
  color?: 'sky' | 'green' | 'orange' | 'purple' | 'pink'
  subValue?: string
  onClick?: () => void
  className?: string
}

const colorMap = {
  sky: {
    text: 'text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/20',
    gradient: 'from-sky-500 to-blue-600',
  },
  green: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    gradient: 'from-emerald-500 to-green-600',
  },
  orange: {
    text: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    gradient: 'from-orange-500 to-red-500',
  },
  purple: {
    text: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    gradient: 'from-violet-500 to-purple-600',
  },
  pink: {
    text: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
    gradient: 'from-pink-500 to-rose-600',
  },
}

export function MetricCard({
  title,
  value,
  unit,
  icon,
  trend,
  trendValue,
  trendLabel = '较上周',
  color = 'sky',
  subValue,
  onClick,
  className,
}: MetricCardProps) {
  const colors = colorMap[color]

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'up'
    ? 'text-emerald-400'
    : trend === 'down'
      ? 'text-rose-400'
      : 'text-slate-400'

  return (
    <Card
      className={cn(
        'relative overflow-hidden group',
        onClick && 'cursor-pointer hover:scale-[1.02] transition-transform duration-300',
        className,
      )}
      onClick={onClick}
    >
      <div className={cn(
        'absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br opacity-20 blur-2xl',
        colors.gradient,
      )} />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            'p-3 rounded-xl',
            colors.bg,
            colors.border,
            'border',
          )}>
            <span className={colors.text}>{icon}</span>
          </div>

          {trend && trendValue && (
            <div className={cn(
              'flex items-center gap-1 text-sm font-medium',
              trendColor,
            )}>
              <TrendIcon size={16} />
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        <div className="mb-1">
          <span className="text-slate-400 text-sm">{title}</span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white tracking-tight">
            {value}
          </span>
          {unit && <span className="text-slate-400 text-sm">{unit}</span>}
        </div>

        {subValue && (
          <p className="text-slate-500 text-sm mt-2">{subValue}</p>
        )}

        {trend && trendLabel && (
          <p className="text-slate-500 text-xs mt-2">{trendLabel}</p>
        )}
      </div>
    </Card>
  )
}

export default MetricCard
