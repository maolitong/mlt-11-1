import React, { useState } from 'react'
import {
  Moon,
  Sun,
  Clock,
  Star,
  BedDouble,
  AlarmClock,
  TrendingUp,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { MetricCard } from '@/components/MetricCard'
import { ProgressRing } from '@/components/ProgressRing'
import { LineChart, BarChart, AreaChart } from '@/charts'
import {
  getSleepSummary,
  getLatestSleep,
  getAverageBedtime,
  getAverageWakeTime,
  getSleepConsistency,
  getSleepTrend,
} from '@/metrics/sleep'
import { formatMinutesToHours } from '@/utils/format'

type TimeRange = '7d' | '30d' | '90d'

export function Sleep() {
  const { data } = useHealthStore()
  const [timeRange, setTimeRange] = useState<TimeRange>('7d')

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
  const summary = getSleepSummary(data.sleepRecords, days)
  const latestSleep = getLatestSleep(data.sleepRecords)
  const trend = getSleepTrend(data.sleepRecords, days)

  const sleepGoal = data.goals.find((g) => g.type === 'sleep')
  const sleepProgress = sleepGoal && latestSleep
    ? Math.min(100, (latestSleep.totalDuration / sleepGoal.targetValue) * 100)
    : 0

  const durationChartData = data.sleepRecords.slice(-days).filter((r) => r.totalDuration > 0).map((r) => ({
    name: r.date.slice(5),
    value: Math.round(r.totalDuration / 60 * 10) / 10,
    目标: (sleepGoal?.targetValue || 480) / 60,
  }))

  const stagesChartData = data.sleepRecords.slice(-7).filter((r) => r.totalDuration > 0).map((r) => ({
    name: r.date.slice(5),
    深睡: Math.round(r.deepSleep / 60 * 10) / 10,
    浅睡: Math.round(r.lightSleep / 60 * 10) / 10,
    REM: Math.round(r.remSleep / 60 * 10) / 10,
  }))

  const deepPercent = latestSleep?.totalDuration
    ? Math.round((latestSleep.deepSleep / latestSleep.totalDuration) * 100)
    : 0
  const remPercent = latestSleep?.totalDuration
    ? Math.round((latestSleep.remSleep / latestSleep.totalDuration) * 100)
    : 0
  const lightPercent = latestSleep?.totalDuration
    ? Math.round((latestSleep.lightSleep / latestSleep.totalDuration) * 100)
    : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">睡眠分析</h1>
          <p className="text-slate-400 text-sm mt-1">了解你的睡眠质量与规律</p>
        </div>
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl">
          {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                timeRange === range
                  ? 'bg-violet-500 text-white'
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
          title="昨晚睡眠"
          value={formatMinutesToHours(latestSleep?.totalDuration || 0)}
          icon={<Moon size={20} />}
          color="purple"
          trend={trend}
          trendValue={trend === 'up' ? '增加' : trend === 'down' ? '减少' : '稳定'}
        />
        <MetricCard
          title="平均睡眠"
          value={formatMinutesToHours(summary.avgDuration)}
          icon={<Clock size={20} />}
          color="sky"
          subValue={`近${days}天均值`}
        />
        <MetricCard
          title="睡眠评分"
          value={latestSleep?.score || 0}
          unit="分"
          icon={<Star size={20} />}
          color="orange"
          subValue={`平均 ${summary.avgScore} 分`}
        />
        <MetricCard
          title="规律性"
          value={summary.consistency}
          unit="%"
          icon={<BedDouble size={20} />}
          color="green"
          subValue="睡眠一致性"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>睡眠时长趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart data={durationChartData} color="#8B5CF6" height={260} unit=" 小时" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>睡眠目标</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ProgressRing
              progress={sleepProgress}
              size={140}
              strokeWidth={10}
              color="#8B5CF6"
              label="完成度"
              subLabel={sleepGoal ? `${sleepGoal.targetValue / 60}小时目标` : ''}
            />
            <div className="mt-6 w-full space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">实际睡眠</span>
                <span className="text-white">{formatMinutesToHours(latestSleep?.totalDuration || 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">睡眠评分</span>
                <span className="text-white">{latestSleep?.score || 0} 分</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>睡眠阶段分布</CardTitle>
        </CardHeader>
        <CardContent>
          <AreaChart
            data={stagesChartData}
            dataKeys={[
              { key: '深睡', color: '#8B5CF6', name: '深睡' },
              { key: '浅睡', color: '#0EA5E9', name: '浅睡' },
              { key: 'REM', color: '#F97316', name: 'REM' },
            ]}
            stacked
            height={240}
            unit=" 小时"
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>平均入睡时间</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center">
                <BedDouble className="w-7 h-7 text-indigo-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{summary.avgBedtime}</p>
                <p className="text-slate-400 text-sm">近{days}天平均</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>平均起床时间</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                <AlarmClock className="w-7 h-7 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{summary.avgWakeTime}</p>
                <p className="text-slate-400 text-sm">近{days}天平均</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>睡眠一致性</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{summary.consistency}%</p>
                <p className="text-slate-400 text-sm">作息规律程度</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>深睡占比</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-violet-400">{deepPercent}%</p>
                <p className="text-slate-400 text-sm mt-1">{formatMinutesToHours(latestSleep?.deepSleep || 0)}</p>
              </div>
              <ProgressRing progress={deepPercent} size={60} strokeWidth={5} color="#8B5CF6" showPercentage={false} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>浅睡占比</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-sky-400">{lightPercent}%</p>
                <p className="text-slate-400 text-sm mt-1">{formatMinutesToHours(latestSleep?.lightSleep || 0)}</p>
              </div>
              <ProgressRing progress={lightPercent} size={60} strokeWidth={5} color="#0EA5E9" showPercentage={false} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>REM 占比</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-orange-400">{remPercent}%</p>
                <p className="text-slate-400 text-sm mt-1">{formatMinutesToHours(latestSleep?.remSleep || 0)}</p>
              </div>
              <ProgressRing progress={remPercent} size={60} strokeWidth={5} color="#F97316" showPercentage={false} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Sleep
