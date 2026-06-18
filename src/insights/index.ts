import type { Insight, HealthData } from '@/types/health'
import { analyzeActivityTrends, analyzeSleepTrends, analyzeHeartRateTrends, analyzeBodyTrends } from './trends'
import { calculateGoalProgress, getGoalAchievementRate } from './goals'

function generateInsights(data: HealthData): Insight[] {
  const insights: Insight[] = []
  let id = 1

  const activityTrends = analyzeActivityTrends(data.activities, 14)
  const sleepTrends = analyzeSleepTrends(data.sleepRecords, 14)
  const hrTrends = analyzeHeartRateTrends(data.heartRates, 14)
  const bodyTrends = analyzeBodyTrends(data.bodyMeasurements, 30)

  const stepsTrend = activityTrends.find((t) => t.metric === '步数')
  if (stepsTrend) {
    if (stepsTrend.direction === 'up' && stepsTrend.changePercent > 10) {
      insights.push({
        id: `insight-${id++}`,
        type: 'positive',
        title: '活动量显著提升',
        description: `近两周步数平均增加${Math.round(stepsTrend.change)}步（+${stepsTrend.changePercent.toFixed(1)}%），继续保持！`,
        metric: 'steps',
      })
    } else if (stepsTrend.direction === 'down' && stepsTrend.changePercent < -10) {
      insights.push({
        id: `insight-${id++}`,
        type: 'warning',
        title: '活动量有所下降',
        description: `近两周步数平均减少${Math.abs(Math.round(stepsTrend.change))}步（${stepsTrend.changePercent.toFixed(1)}%），建议增加日常活动。`,
        metric: 'steps',
      })
    }
  }

  const sleepTrend = sleepTrends.find((t) => t.metric === '睡眠时长')
  if (sleepTrend && sleepTrend.direction === 'up') {
    insights.push({
      id: `insight-${id++}`,
      type: 'positive',
      title: '睡眠时长改善',
      description: `近两周睡眠时长有所增加，睡眠质量可能在提升。`,
      metric: 'sleep',
    })
  }

  const restingHRTrend = hrTrends.find((t) => t.metric === '静息心率')
  if (restingHRTrend) {
    if (restingHRTrend.direction === 'down') {
      insights.push({
        id: `insight-${id++}`,
        type: 'positive',
        title: '静息心率下降',
        description: '静息心率呈下降趋势，通常表示心肺功能在改善。',
        metric: 'heartRate',
      })
    } else if (restingHRTrend.direction === 'up' && restingHRTrend.changePercent > 10) {
      insights.push({
        id: `insight-${id++}`,
        type: 'warning',
        title: '静息心率偏高',
        description: '近期静息心率有所上升，可能与压力、睡眠不足或疲劳有关，请注意休息。',
        metric: 'heartRate',
      })
    }
  }

  const weightTrend = bodyTrends.find((t) => t.metric === '体重')
  if (weightTrend && Math.abs(weightTrend.changePercent) > 2) {
    if (weightTrend.direction === 'down') {
      insights.push({
        id: `insight-${id++}`,
        type: 'info',
        title: '体重呈下降趋势',
        description: `近30天体重下降了${Math.abs(weightTrend.change).toFixed(1)}kg，请注意保持健康饮食。`,
        metric: 'weight',
      })
    } else {
      insights.push({
        id: `insight-${id++}`,
        type: 'info',
        title: '体重呈上升趋势',
        description: `近30天体重增加了${weightTrend.change.toFixed(1)}kg，建议关注饮食与运动平衡。`,
        metric: 'weight',
      })
    }
  }

  const stepsGoal = data.goals.find((g) => g.type === 'steps')
  if (stepsGoal) {
    const achievementRate = getGoalAchievementRate(stepsGoal, data, 30)
    if (achievementRate >= 80) {
      insights.push({
        id: `insight-${id++}`,
        type: 'achievement',
        title: '步数目标达成率高',
        description: `近30天步数目标达成率为${achievementRate}%，表现优秀！`,
        metric: 'steps',
      })
    } else if (achievementRate < 40) {
      insights.push({
        id: `insight-${id++}`,
        type: 'warning',
        title: '步数目标达成率偏低',
        description: `近30天步数目标达成率仅${achievementRate}%，可以尝试从每天多走1000步开始。`,
        metric: 'steps',
      })
    }
  }

  const todayActivity = data.activities[data.activities.length - 1]
  const todayStepsGoal = data.goals.find((g) => g.type === 'steps')
  if (todayActivity && todayStepsGoal) {
    const progress = calculateGoalProgress(todayStepsGoal, data)
    if (progress.achieved) {
      insights.unshift({
        id: `insight-${id++}`,
        type: 'achievement',
        title: '今日步数目标已达成！',
        description: `太棒了！今日已走 ${todayActivity.steps.toLocaleString()} 步，完成目标。`,
        metric: 'steps',
      })
    }
  }

  const recentWorkouts = data.workouts.filter((w) => {
    const date = new Date(w.startTime)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return date >= weekAgo
  })

  if (recentWorkouts.length >= 5) {
    insights.push({
      id: `insight-${id++}`,
      type: 'positive',
      title: '本周运动活跃',
      description: `本周已完成${recentWorkouts.length}次运动，保持良好的运动习惯！`,
      metric: 'workouts',
    })
  }

  if (insights.length === 0) {
    insights.push({
      id: `insight-${id++}`,
      type: 'info',
      title: '各项指标稳定',
      description: '近期健康数据整体平稳，继续保持健康的生活方式。',
    })
  }

  return insights
}

export { generateInsights }
export * from './trends'
export * from './goals'
export * from './correlation'

import * as trends from './trends'
import * as goals from './goals'
import * as correlation from './correlation'

export const insights = {
  trends,
  goals,
  correlation,
  generateInsights,
}

export default insights
