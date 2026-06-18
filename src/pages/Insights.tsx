import React, { useState } from 'react'
import {
  Lightbulb,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Award,
  Info,
  Target,
  BarChart3,
  Heart,
  Moon,
  Footprints,
  Scale,
  Settings,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { ProgressRing } from '@/components/ProgressRing'
import { ScatterChart, BarChart } from '@/charts'
import {
  generateInsights,
  analyzeActivityTrends,
  analyzeSleepTrends,
  analyzeHeartRateTrends,
  analyzeBodyTrends,
  getAllCorrelations,
  calculateGoalProgress,
  getGoalAchievementRate,
} from '@/insights'
import { formatNumber } from '@/utils/format'

type TabType = 'insights' | 'goals' | 'correlation'

export function Insights() {
  const { data, setGoal } = useHealthStore()
  const [activeTab, setActiveTab] = useState<TabType>('insights')
  const [editingGoal, setEditingGoal] = useState<string | null>(null)
  const [goalValue, setGoalValue] = useState<string>('')

  const insights = generateInsights(data)
  const activityTrends = analyzeActivityTrends(data.activities, 14)
  const sleepTrends = analyzeSleepTrends(data.sleepRecords, 14)
  const hrTrends = analyzeHeartRateTrends(data.heartRates, 14)
  const bodyTrends = analyzeBodyTrends(data.bodyMeasurements, 30)
  const correlations = getAllCorrelations(
    data.activities,
    data.heartRates,
    data.sleepRecords,
    data.bodyMeasurements,
  )

  const allTrends = [...activityTrends, ...sleepTrends, ...hrTrends, ...bodyTrends]

  const insightIcon = (type: string) => {
    switch (type) {
      case 'positive': return <TrendingUp className="w-5 h-5 text-emerald-400" />
      case 'warning': return <AlertTriangle className="w-5 h-5 text-orange-400" />
      case 'achievement': return <Award className="w-5 h-5 text-sky-400" />
      default: return <Info className="w-5 h-5 text-slate-400" />
    }
  }

  const insightBg = (type: string) => {
    switch (type) {
      case 'positive': return 'bg-emerald-500/10 border-emerald-500/20'
      case 'warning': return 'bg-orange-500/10 border-orange-500/20'
      case 'achievement': return 'bg-sky-500/10 border-sky-500/20'
      default: return 'bg-slate-700/30 border-slate-600/30'
    }
  }

  const handleEditGoal = (goalType: string, currentValue: number) => {
    setEditingGoal(goalType)
    setGoalValue(currentValue.toString())
  }

  const handleSaveGoal = (goalType: string) => {
    const value = parseFloat(goalValue)
    if (!isNaN(value) && value > 0) {
      setGoal(goalType as any, value)
    }
    setEditingGoal(null)
    setGoalValue('')
  }

  const goalLabels: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
    steps: { label: '每日步数', icon: <Footprints size={18} />, color: '#0EA5E9' },
    distance: { label: '每日距离', icon: <BarChart3 size={18} />, color: '#10B981' },
    calories: { label: '每日消耗', icon: <Target size={18} />, color: '#F97316' },
    activeMinutes: { label: '活动时长', icon: <TrendingUp size={18} />, color: '#8B5CF6' },
    sleep: { label: '睡眠时长', icon: <Moon size={18} />, color: '#EC4899' },
    weight: { label: '目标体重', icon: <Scale size={18} />, color: '#14B8A6' },
    workouts: { label: '每月运动', icon: <Heart size={18} />, color: '#EF4444' },
  }

  const sleepHrCorrelation = correlations.find((c) => c.metricA === '睡眠时长' && c.metricB === '静息心率')
  const stepsCaloriesCorrelation = correlations.find((c) => c.metricA === '步数' && c.metricB === '消耗热量')

  const scatterData = data.sleepRecords
    .filter((s) => s.totalDuration > 0)
    .slice(-30)
    .map((sleep) => {
      const hr = data.heartRates.find((h) => h.date === sleep.date)
      return {
        x: Math.round(sleep.totalDuration / 60 * 10) / 10,
        y: hr?.restingHR || 0,
      }
    })
    .filter((d) => d.y > 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">综合洞察</h1>
          <p className="text-slate-400 text-sm mt-1">深度分析你的健康数据</p>
        </div>
      </div>

      <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl w-fit">
        {[
          { key: 'insights' as const, label: '健康洞察', icon: <Lightbulb size={16} /> },
          { key: 'goals' as const, label: '目标管理', icon: <Target size={16} /> },
          { key: 'correlation' as const, label: '相关性分析', icon: <BarChart3 size={16} /> },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-colors ${
              activeTab === tab.key
                ? 'bg-sky-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'insights' && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>健康洞察</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    className={`p-4 rounded-xl border ${insightBg(insight.type)}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center flex-shrink-0">
                        {insightIcon(insight.type)}
                      </div>
                      <div className="flex-1">
                        <p className={`font-semibold ${
                          insight.type === 'positive' ? 'text-emerald-400' :
                          insight.type === 'warning' ? 'text-orange-400' :
                          insight.type === 'achievement' ? 'text-sky-400' :
                          'text-white'
                        }`}>
                          {insight.title}
                        </p>
                        <p className="text-slate-400 text-sm mt-1">{insight.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>趋势总览</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {allTrends.slice(0, 8).map((trend) => (
                  <div
                    key={trend.metric}
                    className="p-4 rounded-xl bg-slate-700/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-400 text-sm">{trend.metric}</span>
                      {trend.direction === 'up' && <TrendingUp className="w-4 h-4 text-emerald-400" />}
                      {trend.direction === 'down' && <TrendingDown className="w-4 h-4 text-rose-400" />}
                      {trend.direction === 'stable' && <Info className="w-4 h-4 text-slate-400" />}
                    </div>
                    <p className={`text-lg font-bold ${
                      trend.direction === 'up' ? 'text-emerald-400' :
                      trend.direction === 'down' ? 'text-rose-400' :
                      'text-white'
                    }`}>
                      {trend.changePercent > 0 ? '+' : ''}{trend.changePercent.toFixed(1)}%
                    </p>
                    <p className="text-slate-500 text-xs mt-1">{trend.period}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {activeTab === 'goals' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>目标设定</CardTitle>
              <span className="text-xs text-slate-500">点击数值可编辑</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.goals.map((goal) => {
                const label = goalLabels[goal.type]
                const progress = calculateGoalProgress(goal, data)
                const achievementRate = getGoalAchievementRate(goal, data, 30)

                return (
                  <div
                    key={goal.type}
                    className="p-4 rounded-xl bg-slate-700/30"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${label?.color}20`, color: label?.color }}
                      >
                        {label?.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">{label?.label || goal.type}</span>
                          <div className="flex items-center gap-2">
                            {editingGoal === goal.type ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  value={goalValue}
                                  onChange={(e) => setGoalValue(e.target.value)}
                                  className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-white"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleSaveGoal(goal.type)}
                                  className="text-emerald-400 text-sm hover:text-emerald-300"
                                >
                                  保存
                                </button>
                                <button
                                  onClick={() => setEditingGoal(null)}
                                  className="text-slate-400 text-sm hover:text-slate-300"
                                >
                                  取消
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleEditGoal(goal.type, goal.targetValue)}
                                className="text-white font-semibold flex items-center gap-1 hover:text-sky-400 transition-colors"
                              >
                                {formatNumber(goal.targetValue)} {goal.unit}
                                <Settings size={12} className="text-slate-500" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex-1">
                            <div className="h-2 rounded-full bg-slate-600 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${Math.min(100, progress.progress)}%`,
                                  backgroundColor: label?.color,
                                }}
                              />
                            </div>
                            <div className="flex justify-between text-xs text-slate-500 mt-1">
                              <span>今日 {formatNumber(progress.current)} {goal.unit}</span>
                              <span>{progress.progress.toFixed(0)}%</span>
                            </div>
                          </div>
                          {goal.period === 'day' && (
                            <div className="text-right">
                              <p className="text-sm text-white font-medium">{achievementRate}%</p>
                              <p className="text-xs text-slate-500">30天达成率</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'correlation' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>睡眠 vs 静息心率</CardTitle>
              </CardHeader>
              <CardContent>
                <ScatterChart
                  data={scatterData}
                  xKey="x"
                  yKey="y"
                  color="#8B5CF6"
                  height={250}
                  xLabel="睡眠时长(小时)"
                  yLabel="静息心率(bpm)"
                />
                <p className="text-center text-slate-400 text-sm mt-4">
                  {sleepHrCorrelation?.description}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>各指标相关性</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {correlations.map((corr, index) => (
                    <div key={index} className="p-3 rounded-xl bg-slate-700/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white text-sm font-medium">
                          {corr.metricA} ↔ {corr.metricB}
                        </span>
                        <span className={`text-sm font-semibold ${
                          corr.strength === 'strong' ? 'text-emerald-400' :
                          corr.strength === 'moderate' ? 'text-sky-400' :
                          corr.strength === 'weak' ? 'text-orange-400' :
                          'text-slate-500'
                        }`}>
                          {corr.strength === 'strong' ? '强相关' :
                           corr.strength === 'moderate' ? '中等相关' :
                           corr.strength === 'weak' ? '弱相关' : '无相关'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs">{corr.description}</p>
                      <div className="mt-2 h-1.5 rounded-full bg-slate-600 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-500"
                          style={{ width: `${Math.abs(corr.correlation) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>关于相关性分析</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-slate-300">
                <p>
                  <span className="text-white font-medium">皮尔逊相关系数</span>：用于衡量两个变量之间线性相关程度，取值范围为 -1 到 1。
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <p className="text-emerald-400 font-bold">{'|r| ≥ 0.7'}</p>
                    <p className="text-slate-400 text-xs mt-1">强相关</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <p className="text-sky-400 font-bold">{'0.4 ≤ |r| < 0.7'}</p>
                    <p className="text-slate-400 text-xs mt-1">中等相关</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <p className="text-orange-400 font-bold">{'0.2 ≤ |r| < 0.4'}</p>
                    <p className="text-slate-400 text-xs mt-1">弱相关</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <p className="text-slate-500 font-bold">{'|r| < 0.2'}</p>
                    <p className="text-slate-400 text-xs mt-1">无明显相关</p>
                  </div>
                </div>
                <p className="text-slate-500 text-xs">
                  注意：相关性不等于因果关系。数据仅供参考，不能替代专业医疗建议。
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default Insights
