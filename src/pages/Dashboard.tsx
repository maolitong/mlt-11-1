import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Footprints,
  Heart,
  Moon,
  Scale,
  Dumbbell,
  Activity,
  TrendingUp,
  ChevronRight,
  Flame,
  Clock,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { MetricCard } from '@/components/MetricCard'
import { ProgressRing } from '@/components/ProgressRing'
import { LineChart, BarChart, PieChart } from '@/charts'
import {
  getTodayActivity,
  getAverageSteps,
  getGoalStreak,
  compareToPreviousPeriod,
} from '@/metrics/activity'
import { getLatestSleep, getAverageSleepDuration } from '@/metrics/sleep'
import { getLatestHeartRate, getRestingHRAverage } from '@/metrics/heartRate'
import { getLatestMeasurement } from '@/metrics/body'
import { getWorkoutSummary, getRecentWorkouts, getWorkoutTypeLabel } from '@/metrics/workout'
import { formatNumber, formatDistance, formatMinutesToHours } from '@/utils/format'
import { generateInsights } from '@/insights'

export function Dashboard() {
  const navigate = useNavigate()
  const { data } = useHealthStore()

  const todayActivity = getTodayActivity(data.activities)
  const avgSteps = getAverageSteps(data.activities, 7)
  const streak = getGoalStreak(data.activities, 10000)
  const periodChange = compareToPreviousPeriod(data.activities, 7)

  const latestSleep = getLatestSleep(data.sleepRecords)
  const avgSleep = getAverageSleepDuration(data.sleepRecords, 7)

  const latestHR = getLatestHeartRate(data.heartRates)
  const avgRestingHR = getRestingHRAverage(data.heartRates, 7)

  const latestBody = getLatestMeasurement(data.bodyMeasurements)

  const workoutSummary = getWorkoutSummary(data.workouts, 30)
  const recentWorkouts = getRecentWorkouts(data.workouts, 3)

  const insights = generateInsights(data).slice(0, 3)

  const stepsGoal = data.goals.find((g) => g.type === 'steps')
  const stepsProgress = stepsGoal && todayActivity
    ? Math.min(100, (todayActivity.steps / stepsGoal.targetValue) * 100)
    : 0

  const sleepGoal = data.goals.find((g) => g.type === 'sleep')
  const sleepProgress = sleepGoal && latestSleep
    ? Math.min(100, (latestSleep.totalDuration / sleepGoal.targetValue) * 100)
    : 0

  const stepsChartData = data.activities.slice(-7).map((a) => ({
    name: a.date.slice(5),
    value: a.steps,
  }))

  const caloriesChartData = data.activities.slice(-7).map((a) => ({
    name: a.date.slice(5),
    value: a.calories,
  }))

  const workoutTypeData = Object.entries(workoutSummary.byType).map(([type, count]) => ({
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">今日概览</h1>
          <p className="text-slate-400 text-sm mt-1">记录每一步，健康生活从此开始</p>
        </div>
        <div className="text-right">
          <p className="text-slate-400 text-sm">连续打卡</p>
          <p className="text-2xl font-bold text-emerald-400">{streak} 天</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="今日步数"
          value={formatNumber(todayActivity?.steps || 0)}
          unit="步"
          icon={<Footprints size={20} />}
          trend={periodChange.stepsChangePercent > 0 ? 'up' : periodChange.stepsChangePercent < 0 ? 'down' : 'stable'}
          trendValue={`${periodChange.stepsChangePercent > 0 ? '+' : ''}${periodChange.stepsChangePercent}%`}
          color="sky"
          subValue={`周均 ${formatNumber(avgSteps)} 步`}
          onClick={() => navigate('/activity')}
        />
        <MetricCard
          title="今日消耗"
          value={formatNumber(todayActivity?.calories || 0)}
          unit="千卡"
          icon={<Flame size={20} />}
          trend={periodChange.caloriesChangePercent > 0 ? 'up' : periodChange.caloriesChangePercent < 0 ? 'down' : 'stable'}
          trendValue={`${periodChange.caloriesChangePercent > 0 ? '+' : ''}${periodChange.caloriesChangePercent}%`}
          color="orange"
          subValue={`活动时长 ${formatMinutesToHours(todayActivity?.activeMinutes || 0)}`}
          onClick={() => navigate('/activity')}
        />
        <MetricCard
          title="静息心率"
          value={latestHR?.restingHR || 0}
          unit="bpm"
          icon={<Heart size={20} />}
          trend="down"
          trendValue="-2bpm"
          color="pink"
          subValue={`周均 ${avgRestingHR} bpm`}
          onClick={() => navigate('/heart-rate')}
        />
        <MetricCard
          title="昨晚睡眠"
          value={formatMinutesToHours(latestSleep?.totalDuration || 0)}
          icon={<Moon size={20} />}
          trend="stable"
          trendValue="稳定"
          color="purple"
          subValue={`周均 ${formatMinutesToHours(avgSleep)}`}
          onClick={() => navigate('/sleep')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>步数趋势</CardTitle>
              <button
                onClick={() => navigate('/activity')}
                className="text-sky-400 text-sm flex items-center gap-1 hover:text-sky-300 transition-colors"
              >
                查看详情 <ChevronRight size={14} />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <BarChart data={stepsChartData} color="#0EA5E9" height={220} unit="步" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>今日目标</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-around">
              <ProgressRing
                progress={stepsProgress}
                size={100}
                strokeWidth={7}
                color="#0EA5E9"
                label="步数"
              />
              <ProgressRing
                progress={sleepProgress}
                size={100}
                strokeWidth={7}
                color="#8B5CF6"
                label="睡眠"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>消耗趋势</CardTitle>
              <span className="text-xs text-slate-500">近7天</span>
            </div>
          </CardHeader>
          <CardContent>
            <LineChart data={caloriesChartData} color="#F97316" height={180} unit="千卡" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>运动分布</CardTitle>
              <span className="text-xs text-slate-500">近30天</span>
            </div>
          </CardHeader>
          <CardContent>
            <PieChart data={workoutTypeData} height={180} innerRadius={40} outerRadius={65} unit="次" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>身体指标</CardTitle>
              <button
                onClick={() => navigate('/body')}
                className="text-sky-400 text-sm flex items-center gap-1 hover:text-sky-300 transition-colors"
              >
                详情 <ChevronRight size={14} />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center">
                    <Scale className="w-5 h-5 text-sky-400" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">体重</p>
                    <p className="text-white font-semibold">{latestBody?.weight || '--'} kg</p>
                  </div>
                </div>
                <span className="text-emerald-400 text-sm">-0.5kg</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-violet-400" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">BMI</p>
                    <p className="text-white font-semibold">{latestBody?.bmi || '--'}</p>
                  </div>
                </div>
                <span className="text-slate-400 text-sm">正常</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-pink-400" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">体脂率</p>
                    <p className="text-white font-semibold">{latestBody?.bodyFat || '--'}%</p>
                  </div>
                </div>
                <span className="text-slate-400 text-sm">标准</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>最近运动</CardTitle>
              <button
                onClick={() => navigate('/workouts')}
                className="text-sky-400 text-sm flex items-center gap-1 hover:text-sky-300 transition-colors"
              >
                全部 <ChevronRight size={14} />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentWorkouts.length > 0 ? recentWorkouts.map((workout) => (
                <div
                  key={workout.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 flex items-center justify-center">
                      <Dumbbell className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{workout.name || getWorkoutTypeLabel(workout.type)}</p>
                      <p className="text-slate-500 text-xs">{new Date(workout.startTime).toLocaleDateString('zh-CN')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-medium text-sm">
                      {workout.distance ? formatDistance(workout.distance) : `${workout.duration} 分钟`}
                    </p>
                    <p className="text-slate-500 text-xs">{workout.calories} 千卡</p>
                  </div>
                </div>
              )) : (
                <p className="text-slate-500 text-center py-4">暂无运动记录</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>健康洞察</CardTitle>
              <button
                onClick={() => navigate('/insights')}
                className="text-sky-400 text-sm flex items-center gap-1 hover:text-sky-300 transition-colors"
              >
                更多 <ChevronRight size={14} />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-3 rounded-xl border ${
                    insight.type === 'positive' ? 'bg-emerald-500/10 border-emerald-500/20' :
                    insight.type === 'warning' ? 'bg-orange-500/10 border-orange-500/20' :
                    insight.type === 'achievement' ? 'bg-sky-500/10 border-sky-500/20' :
                    'bg-slate-700/30 border-slate-600/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {insight.type === 'positive' && <TrendingUp className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />}
                    {insight.type === 'warning' && <Activity className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />}
                    {insight.type === 'achievement' && <Dumbbell className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />}
                    {insight.type === 'info' && <Clock className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />}
                    <div>
                      <p className={`font-medium text-sm ${
                        insight.type === 'positive' ? 'text-emerald-400' :
                        insight.type === 'warning' ? 'text-orange-400' :
                        insight.type === 'achievement' ? 'text-sky-400' :
                        'text-white'
                      }`}>
                        {insight.title}
                      </p>
                      <p className="text-slate-400 text-xs mt-1">{insight.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
