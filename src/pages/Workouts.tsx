import React, { useState } from 'react'
import {
  Dumbbell,
  Clock,
  Flame,
  MapPin,
  Heart,
  ChevronRight,
  Calendar,
  Activity,
  TrendingUp,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { MetricCard } from '@/components/MetricCard'
import { PieChart, BarChart, LineChart } from '@/charts'
import {
  getWorkoutSummary,
  getWorkoutCountByType,
  getRecentWorkouts,
  getWorkoutTypeLabel,
  getWorkoutsByMonth,
} from '@/metrics/workout'
import { formatDistance, formatMinutesToHours, formatNumber } from '@/utils/format'
import type { WorkoutType } from '@/types/health'

type TimeRange = '7d' | '30d' | '90d'
type FilterType = WorkoutType | 'all'

export function Workouts() {
  const { data } = useHealthStore()
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')
  const [filterType, setFilterType] = useState<FilterType>('all')

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
  const summary = getWorkoutSummary(data.workouts, days)

  const filteredWorkouts = filterType === 'all'
    ? data.workouts
    : data.workouts.filter((w) => w.type === filterType)

  const recentWorkouts = getRecentWorkouts(filteredWorkouts, 10)
  const typeCounts = getWorkoutCountByType(data.workouts)

  const workoutTypeData = Object.entries(summary.byType).map(([type, count]) => ({
    name: getWorkoutTypeLabel(type as any),
    value: count,
    color:
      type === 'running' ? '#0EA5E9' :
      type === 'cycling' ? '#10B981' :
      type === 'walking' ? '#8B5CF6' :
      type === 'yoga' ? '#F97316' :
      type === 'strength' ? '#EF4444' :
      type === 'hiit' ? '#EC4899' : '#64748B',
  }))

  const monthlyData = Object.entries(getWorkoutsByMonth(data.workouts))
    .slice(-6)
    .map(([month, workouts]) => ({
      name: month.slice(2),
      次数: workouts.length,
      里程: Math.round(workouts.reduce((acc, w) => acc + (w.distance || 0), 0) / 1000),
    }))

  const workoutTypes = Object.keys(typeCounts) as WorkoutType[]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">训练记录</h1>
          <p className="text-slate-400 text-sm mt-1">查看与分析你的运动表现</p>
        </div>
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl">
          {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                timeRange === range
                  ? 'bg-orange-500 text-white'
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
          title="运动次数"
          value={summary.count}
          unit="次"
          icon={<Dumbbell size={20} />}
          color="orange"
          subValue={`近${days}天`}
        />
        <MetricCard
          title="总里程"
          value={formatDistance(summary.totalDistance)}
          icon={<MapPin size={20} />}
          color="sky"
          subValue="累计运动距离"
        />
        <MetricCard
          title="总时长"
          value={formatMinutesToHours(summary.totalDuration)}
          icon={<Clock size={20} />}
          color="green"
          subValue="累计运动时间"
        />
        <MetricCard
          title="总消耗"
          value={formatNumber(summary.totalCalories)}
          unit="千卡"
          icon={<Flame size={20} />}
          color="pink"
          subValue="累计热量消耗"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>月度统计</CardTitle>
              <span className="text-xs text-slate-500">近6个月</span>
            </div>
          </CardHeader>
          <CardContent>
            <BarChart
              data={monthlyData}
              dataKey="次数"
              color="#F97316"
              height={240}
              unit="次"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>运动类型分布</CardTitle>
          </CardHeader>
          <CardContent>
            <PieChart
              data={workoutTypeData}
              height={240}
              innerRadius={45}
              outerRadius={70}
              unit="次"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>运动记录</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                  filterType === 'all'
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                全部
              </button>
              {workoutTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                    filterType === type
                      ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {getWorkoutTypeLabel(type)}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {recentWorkouts.length > 0 ? recentWorkouts.map((workout) => (
              <div
                key={workout.id}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 flex items-center justify-center">
                    <Dumbbell className="w-6 h-6 text-sky-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {workout.name || getWorkoutTypeLabel(workout.type)}
                    </p>
                    <p className="text-slate-500 text-sm flex items-center gap-2">
                      <Calendar size={12} />
                      {new Date(workout.startTime).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-white font-medium">
                      {workout.distance ? formatDistance(workout.distance) : '-'}
                    </p>
                    <p className="text-slate-500 text-xs">距离</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-medium">
                      {formatMinutesToHours(workout.duration)}
                    </p>
                    <p className="text-slate-500 text-xs">时长</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-medium flex items-center justify-end gap-1">
                      <Heart size={12} className="text-rose-400" />
                      {workout.avgHR || '-'}
                    </p>
                    <p className="text-slate-500 text-xs">平均心率</p>
                  </div>
                  <div className="text-right">
                    <p className="text-orange-400 font-medium">{workout.calories}</p>
                    <p className="text-slate-500 text-xs">千卡</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600" />
                </div>
              </div>
            )) : (
              <p className="text-slate-500 text-center py-8">暂无运动记录</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>平均配速</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-500/20 flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-sky-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">5'30"</p>
                <p className="text-slate-400 text-sm">跑步平均配速</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>平均心率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500/20 to-pink-500/20 flex items-center justify-center">
                <Heart className="w-7 h-7 text-rose-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">145 bpm</p>
                <p className="text-slate-400 text-sm">运动平均心率</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>单次最长</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center">
                <Activity className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">90 分钟</p>
                <p className="text-slate-400 text-sm">单次最长运动</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Workouts
