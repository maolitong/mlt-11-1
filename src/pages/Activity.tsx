import React, { useState } from 'react'
import {
  Footprints,
  Flame,
  Clock,
  MapPin,
  TrendingUp,
  Target,
  Zap,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { MetricCard } from '@/components/MetricCard'
import { ProgressRing } from '@/components/ProgressRing'
import { BarChart, LineChart } from '@/charts'
import {
  getTodayActivity,
  getActivitySummary,
  getGoalStreak,
  getDaysMetGoal,
  compareToPreviousPeriod,
} from '@/metrics/activity'
import { formatNumber, formatDistance, formatMinutesToHours } from '@/utils/format'

type TimeRange = '7d' | '30d' | '90d'

export function Activity() {
  const { data } = useHealthStore()
  const [timeRange, setTimeRange] = useState<TimeRange>('7d')

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90

  const todayActivity = getTodayActivity(data.activities)
  const summary = getActivitySummary(data.activities, days)
  const periodChange = compareToPreviousPeriod(data.activities, days)

  const stepsGoal = data.goals.find((g) => g.type === 'steps')
  const streak = stepsGoal ? getGoalStreak(data.activities, stepsGoal.targetValue) : 0
  const daysMetGoal = stepsGoal ? getDaysMetGoal(data.activities, stepsGoal.targetValue, days) : 0

  const stepsChartData = data.activities.slice(-days).map((a) => ({
    name: a.date.slice(5),
    步数: a.steps,
    目标: stepsGoal?.targetValue || 10000,
  }))

  const distanceChartData = data.activities.slice(-days).map((a) => ({
    name: a.date.slice(5),
    value: Math.round(a.distance / 100) / 10,
  }))

  const caloriesChartData = data.activities.slice(-days).map((a) => ({
    name: a.date.slice(5),
    value: a.calories,
  }))

  const stepsProgress = stepsGoal && todayActivity
    ? Math.min(100, (todayActivity.steps / stepsGoal.targetValue) * 100)
    : 0

  const distanceGoal = data.goals.find((g) => g.type === 'distance')
  const distanceProgress = distanceGoal && todayActivity
    ? Math.min(100, (todayActivity.distance / distanceGoal.targetValue) * 100)
    : 0

  const caloriesGoal = data.goals.find((g) => g.type === 'calories')
  const caloriesProgress = caloriesGoal && todayActivity
    ? Math.min(100, (todayActivity.calories / caloriesGoal.targetValue) * 100)
    : 0

  const activeGoal = data.goals.find((g) => g.type === 'activeMinutes')
  const activeProgress = activeGoal && todayActivity
    ? Math.min(100, (todayActivity.activeMinutes / activeGoal.targetValue) * 100)
    : 0

  const achievementRate = days > 0 ? Math.round((daysMetGoal / days) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">活动分析</h1>
          <p className="text-slate-400 text-sm mt-1">追踪每日活动量与消耗</p>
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
          title="今日步数"
          value={formatNumber(todayActivity?.steps || 0)}
          unit="步"
          icon={<Footprints size={20} />}
          color="sky"
          trend={periodChange.stepsChangePercent > 0 ? 'up' : periodChange.stepsChangePercent < 0 ? 'down' : 'stable'}
          trendValue={`${periodChange.stepsChangePercent > 0 ? '+' : ''}${periodChange.stepsChangePercent}%`}
          trendLabel={`较上${days}天`}
        />
        <MetricCard
          title="今日距离"
          value={formatDistance(todayActivity?.distance || 0)}
          icon={<MapPin size={20} />}
          color="green"
          subValue={`${days}天总计 ${formatDistance(summary.totalDistance)}`}
        />
        <MetricCard
          title="今日消耗"
          value={formatNumber(todayActivity?.calories || 0)}
          unit="千卡"
          icon={<Flame size={20} />}
          color="orange"
          trend={periodChange.caloriesChangePercent > 0 ? 'up' : periodChange.caloriesChangePercent < 0 ? 'down' : 'stable'}
          trendValue={`${periodChange.caloriesChangePercent > 0 ? '+' : ''}${periodChange.caloriesChangePercent}%`}
        />
        <MetricCard
          title="活动时长"
          value={formatMinutesToHours(todayActivity?.activeMinutes || 0)}
          icon={<Clock size={20} />}
          color="purple"
          subValue={`${days}天均值 ${formatMinutesToHours(summary.avgActiveMinutes)}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>步数趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <BarChart
                data={stepsChartData}
                dataKey="步数"
                color="#0EA5E9"
                height={250}
                unit="步"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>目标进度</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-around">
                <ProgressRing
                  progress={stepsProgress}
                  size={90}
                  strokeWidth={6}
                  color="#0EA5E9"
                  label="步数"
                />
                <ProgressRing
                  progress={caloriesProgress}
                  size={90}
                  strokeWidth={6}
                  color="#F97316"
                  label="消耗"
                />
              </div>
              <div className="flex items-center justify-around">
                <ProgressRing
                  progress={distanceProgress}
                  size={90}
                  strokeWidth={6}
                  color="#10B981"
                  label="距离"
                />
                <ProgressRing
                  progress={activeProgress}
                  size={90}
                  strokeWidth={6}
                  color="#8B5CF6"
                  label="活动"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>距离趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart data={distanceChartData} color="#10B981" height={200} unit="km" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>消耗趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart data={caloriesChartData} color="#F97316" height={200} unit="千卡" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>连续打卡</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                <Zap className="w-7 h-7 text-amber-400" />
              </div>
              <div>
                <p className="text-3xl font-bold text-white">{streak}</p>
                <p className="text-slate-400 text-sm">连续达标天数</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>达标天数</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center">
                <Target className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <p className="text-3xl font-bold text-white">{daysMetGoal} / {days}</p>
                <p className="text-slate-400 text-sm">近{days}天达标天数</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>达标率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-sky-400" />
              </div>
              <div>
                <p className="text-3xl font-bold text-white">{achievementRate}%</p>
                <p className="text-slate-400 text-sm">目标达成率</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Activity
