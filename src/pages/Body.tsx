import React, { useState } from 'react'
import {
  Scale,
  Activity,
  TrendingDown,
  TrendingUp,
  Minus,
  Target,
  Calculator,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { MetricCard } from '@/components/MetricCard'
import { ProgressRing } from '@/components/ProgressRing'
import { LineChart } from '@/charts'
import {
  getBodySummary,
  getBMICategory,
  calculateBMI,
} from '@/metrics/body'
import { formatNumber } from '@/utils/format'

type TimeRange = '30d' | '90d' | '180d'

export function Body() {
  const { data } = useHealthStore()
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')

  const days = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 180
  const summary = getBodySummary(data.bodyMeasurements, days)

  const weightGoal = data.goals.find((g) => g.type === 'weight')
  const weightProgress = weightGoal && summary.latestWeight
    ? Math.min(100, Math.max(0, (summary.latestWeight > weightGoal.targetValue
      ? 100 - ((summary.latestWeight - weightGoal.targetValue) / weightGoal.targetValue * 100)
      : 100
    )))
    : 0

  const weightChartData = data.bodyMeasurements
    .filter((m) => {
      const date = new Date(m.date)
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - days)
      return date >= cutoff
    })
    .map((m) => ({
      name: m.date.slice(5),
      体重: m.weight,
      目标: weightGoal?.targetValue || 68,
    }))

  const bmiChartData = data.bodyMeasurements
    .filter((m) => {
      const date = new Date(m.date)
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - days)
      return date >= cutoff
    })
    .map((m) => ({
      name: m.date.slice(5),
      value: m.bmi,
    }))

  const bodyFatChartData = data.bodyMeasurements
    .filter((m) => {
      const date = new Date(m.date)
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - days)
      return date >= cutoff && m.bodyFat
    })
    .map((m) => ({
      name: m.date.slice(5),
      value: m.bodyFat,
    }))

  const weightTrendIcon = summary.weightTrend < 0
    ? TrendingDown
    : summary.weightTrend > 0
      ? TrendingUp
      : Minus
  const weightTrendColor = summary.weightTrend < 0 ? 'text-emerald-400' : summary.weightTrend > 0 ? 'text-orange-400' : 'text-slate-400'

  const bmiCategory = getBMICategory(summary.latestBMI)
  const bmiCategoryColor =
    bmiCategory === '正常' ? 'text-emerald-400' :
    bmiCategory === '偏瘦' ? 'text-sky-400' :
    bmiCategory === '超重' ? 'text-orange-400' : 'text-red-400'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">身体指标</h1>
          <p className="text-slate-400 text-sm mt-1">追踪体重与身体成分变化</p>
        </div>
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl">
          {(['30d', '90d', '180d'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                timeRange === range
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {range === '30d' ? '30天' : range === '90d' ? '90天' : '180天'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="当前体重"
          value={summary.latestWeight || '--'}
          unit="kg"
          icon={<Scale size={20} />}
          color="green"
          trend={summary.weightTrend < 0 ? 'down' : summary.weightTrend > 0 ? 'up' : 'stable'}
          trendValue={`${summary.weightTrend > 0 ? '+' : ''}${summary.weightTrend}kg`}
          trendLabel={`近${days}天变化`}
        />
        <MetricCard
          title="BMI"
          value={summary.latestBMI || '--'}
          icon={<Activity size={20} />}
          color="sky"
          subValue={bmiCategory}
        />
        <MetricCard
          title="体脂率"
          value={summary.latestBodyFat || '--'}
          unit="%"
          icon={<Target size={20} />}
          color="orange"
          subValue="身体脂肪比例"
        />
        <MetricCard
          title="肌肉量"
          value={summary.latestMuscleMass || '--'}
          unit="kg"
          icon={<Calculator size={20} />}
          color="purple"
          subValue="估算肌肉质量"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>体重趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart
              data={weightChartData}
              dataKey="体重"
              secondaryDataKey="目标"
              color="#10B981"
              secondaryColor="#F97316"
              height={260}
              unit=" kg"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>体重目标</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ProgressRing
              progress={weightProgress}
              size={140}
              strokeWidth={10}
              color="#10B981"
              label="完成度"
            />
            <div className="mt-6 w-full space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">当前体重</span>
                <span className="text-white">{summary.latestWeight} kg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">目标体重</span>
                <span className="text-white">{weightGoal?.targetValue || '--'} kg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">距目标</span>
                <span className={weightTrendColor}>
                  {weightGoal ? `${Math.abs(summary.latestWeight - weightGoal.targetValue).toFixed(1)} kg` : '--'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>BMI 趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart data={bmiChartData} color="#0EA5E9" height={220} unit="" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>体脂率趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart data={bodyFatChartData} color="#F97316" height={220} unit="%" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>BMI 参考标准</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: '偏瘦', range: '< 18.5', color: 'bg-sky-500' },
                { label: '正常', range: '18.5 - 24', color: 'bg-emerald-500' },
                { label: '超重', range: '24 - 28', color: 'bg-orange-500' },
                { label: '肥胖', range: '≥ 28', color: 'bg-red-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-white text-sm">{item.label}</span>
                  </div>
                  <span className="text-slate-400 text-sm">{item.range} kg/m²</span>
                </div>
              ))}
              <div className="mt-4 p-3 rounded-xl bg-slate-700/30">
                <p className="text-sm text-slate-300">
                  你的 BMI 为 <span className={`font-semibold ${bmiCategoryColor}`}>{summary.latestBMI}</span>，
                  属于<span className={`font-semibold ${bmiCategoryColor}`}> {bmiCategory} </span>范围。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>健康建议</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <TrendingDown className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-emerald-400 font-medium text-sm">体重呈下降趋势</p>
                  <p className="text-slate-400 text-xs mt-1">
                    近{days}天体重下降了{Math.abs(summary.weightTrend)}kg，保持健康饮食与规律运动。
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-sky-500/10 border border-sky-500/20">
                <Activity className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sky-400 font-medium text-sm">保持运动</p>
                  <p className="text-slate-400 text-xs mt-1">
                    每周进行 150 分钟中等强度有氧运动，配合力量训练效果更佳。
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                <Scale className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-violet-400 font-medium text-sm">均衡饮食</p>
                  <p className="text-slate-400 text-xs mt-1">
                    控制每日热量摄入，保证蛋白质、碳水、脂肪的合理比例。
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Body
