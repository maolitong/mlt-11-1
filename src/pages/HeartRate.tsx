import React, { useState } from 'react'
import {
  Heart,
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Zap,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { MetricCard } from '@/components/MetricCard'
import { LineChart, BarChart, PieChart } from '@/charts'
import {
  getHeartRateSummary,
  getHRAverageByZone,
  getRestingHRTrend,
  getLatestHeartRate,
} from '@/metrics/heartRate'
import { formatNumber } from '@/utils/format'

type TimeRange = '7d' | '30d' | '90d'

export function HeartRate() {
  const { data } = useHealthStore()
  const [timeRange, setTimeRange] = useState<TimeRange>('7d')

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
  const summary = getHeartRateSummary(data.heartRates, days)
  const latestHR = getLatestHeartRate(data.heartRates)
  const trend = getRestingHRTrend(data.heartRates, days)
  const zones = getHRAverageByZone(data.heartRates, days)

  const restingHRData = data.heartRates.slice(-days).filter((r) => r.restingHR > 0).map((r) => ({
    name: r.date.slice(5),
    静息心率: r.restingHR,
    平均心率: r.averageHR,
  }))

  const zonesChartData = zones.map((z) => ({
    name: z.name,
    value: z.duration,
    color: z.color,
  }))

  const zoneDetails = zones.map((z) => ({
    name: z.name,
    value: Math.round(z.duration / 60),
    color: z.color,
    min: Math.round(z.min),
    max: Math.round(z.max),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">心率分析</h1>
          <p className="text-slate-400 text-sm mt-1">监测心脏健康状态</p>
        </div>
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl">
          {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                timeRange === range
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {range === '7d' ? '7天' : range === '30d' ? '30天' : '90天'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="静息心率"
          value={summary.avgRestingHR || '--'}
          unit="bpm"
          icon={<Heart size={20} />}
          color="pink"
          trend={trend}
          trendValue={trend === 'down' ? '下降' : trend === 'up' ? '上升' : '稳定'}
        />
        <MetricCard
          title="平均心率"
          value={summary.avgHR || '--'}
          unit="bpm"
          icon={<Activity size={20} />}
          color="sky"
          subValue="全天平均"
        />
        <MetricCard
          title="最高心率"
          value={summary.maxHR || '--'}
          unit="bpm"
          icon={<Zap size={20} />}
          color="orange"
          subValue={`${days}天内最高`}
        />
        <MetricCard
          title="HRV"
          value={summary.avgHRV || '--'}
          unit="ms"
          icon={<BarChart3 size={20} />}
          color="green"
          subValue="心率变异性"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>心率趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart
              data={restingHRData}
              dataKey="静息心率"
              secondaryDataKey="平均心率"
              color="#F472B6"
              secondaryColor="#0EA5E9"
              height={280}
              unit=" bpm"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>心率区间分布</CardTitle>
          </CardHeader>
          <CardContent>
            <PieChart
              data={zonesChartData}
              height={280}
              innerRadius={50}
              outerRadius={80}
              unit="分钟"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>各心率区间详情</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {zoneDetails.map((zone) => (
              <div key={zone.name} className="flex items-center gap-4">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: zone.color }}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white text-sm font-medium">{zone.name}</span>
                    <span className="text-slate-400 text-sm">{zone.min} - {zone.max} bpm</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (zone.value / 600) * 100)}%`,
                        backgroundColor: zone.color,
                      }}
                    />
                  </div>
                </div>
                <span className="text-white font-medium text-sm w-16 text-right">
                  {zone.value} 分钟
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>心率小知识</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-400 mt-2 flex-shrink-0" />
                <p><span className="text-white font-medium">静息心率</span>：安静状态下的心率，通常越低表示心肺功能越好。成年正常范围 60-100 bpm。</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-sky-400 mt-2 flex-shrink-0" />
                <p><span className="text-white font-medium">心率变异性 (HRV)</span>：心跳间隔的微小变化，反映自主神经系统的平衡状态。</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 flex-shrink-0" />
                <p><span className="text-white font-medium">有氧区间</span>：最大心率的 70-80%，此区间运动可以有效提升心肺功能。</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>状态解读</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="flex items-center gap-3">
                  <TrendingDown className="w-6 h-6 text-emerald-400" />
                  <div>
                    <p className="text-emerald-400 font-medium">静息心率下降</p>
                    <p className="text-slate-400 text-sm">通常表示心肺功能提升</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-sky-500/10 border border-sky-500/20">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-sky-400" />
                  <div>
                    <p className="text-sky-400 font-medium">HRV 较高</p>
                    <p className="text-slate-400 text-sm">身体恢复状态良好</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default HeartRate
