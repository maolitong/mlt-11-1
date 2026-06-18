import type { TrendAnalysis, DailyActivity, HeartRateRecord, SleepRecord, BodyMeasurement } from '@/types/health'

function calculateTrend(
  values: number[],
  metric: string,
  period: string,
): TrendAnalysis {
  if (values.length < 4) {
    return {
      metric,
      direction: 'stable',
      change: 0,
      changePercent: 0,
      period,
    }
  }

  const mid = Math.floor(values.length / 2)
  const firstHalf = values.slice(0, mid)
  const secondHalf = values.slice(mid)

  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length

  const change = secondAvg - firstAvg
  const changePercent = firstAvg !== 0 ? (change / firstAvg) * 100 : 0

  let direction: 'up' | 'down' | 'stable' = 'stable'
  if (Math.abs(changePercent) > 5) {
    direction = changePercent > 0 ? 'up' : 'down'
  }

  return {
    metric,
    direction,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    period,
  }
}

export function analyzeActivityTrends(
  activities: DailyActivity[],
  days: number = 14,
): TrendAnalysis[] {
  const recent = activities.slice(-days)

  return [
    calculateTrend(recent.map((a) => a.steps), '步数', `${days}天`),
    calculateTrend(recent.map((a) => a.distance), '距离', `${days}天`),
    calculateTrend(recent.map((a) => a.calories), '消耗', `${days}天`),
    calculateTrend(recent.map((a) => a.activeMinutes), '活动时长', `${days}天`),
  ]
}

export function analyzeHeartRateTrends(
  heartRates: HeartRateRecord[],
  days: number = 14,
): TrendAnalysis[] {
  const recent = heartRates.slice(-days).filter((r) => r.restingHR > 0)

  return [
    calculateTrend(recent.map((r) => r.restingHR), '静息心率', `${days}天`),
    calculateTrend(recent.map((r) => r.averageHR), '平均心率', `${days}天`),
  ]
}

export function analyzeSleepTrends(
  sleepRecords: SleepRecord[],
  days: number = 14,
): TrendAnalysis[] {
  const recent = sleepRecords.slice(-days).filter((r) => r.totalDuration > 0)

  return [
    calculateTrend(recent.map((r) => r.totalDuration), '睡眠时长', `${days}天`),
    calculateTrend(recent.map((r) => r.deepSleep), '深睡时长', `${days}天`),
    calculateTrend(recent.map((r) => r.score), '睡眠评分', `${days}天`),
  ]
}

export function analyzeBodyTrends(
  measurements: BodyMeasurement[],
  days: number = 30,
): TrendAnalysis[] {
  const recent = measurements.slice(-Math.ceil(days / 3))

  return [
    calculateTrend(recent.map((m) => m.weight), '体重', `${days}天`),
    calculateTrend(recent.filter((m) => m.bodyFat).map((m) => m.bodyFat || 0), '体脂率', `${days}天`),
  ]
}

export default {
  analyzeActivityTrends,
  analyzeHeartRateTrends,
  analyzeSleepTrends,
  analyzeBodyTrends,
}
