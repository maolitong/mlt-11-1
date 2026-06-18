import type { SleepRecord } from '@/types/health'

export function getLatestSleep(records: SleepRecord[]): SleepRecord | undefined {
  const valid = records.filter((r) => r.totalDuration > 0)
  return valid[valid.length - 1]
}

export function getAverageSleepDuration(records: SleepRecord[], days: number = 7): number {
  const recent = records.slice(-days).filter((r) => r.totalDuration > 0)
  if (recent.length === 0) return 0
  const sum = recent.reduce((acc, r) => acc + r.totalDuration, 0)
  return Math.round(sum / recent.length)
}

export function getAverageDeepSleep(records: SleepRecord[], days: number = 7): number {
  const recent = records.slice(-days).filter((r) => r.deepSleep > 0)
  if (recent.length === 0) return 0
  const sum = recent.reduce((acc, r) => acc + r.deepSleep, 0)
  return Math.round(sum / recent.length)
}

export function getAverageSleepScore(records: SleepRecord[], days: number = 7): number {
  const recent = records.slice(-days).filter((r) => r.score > 0)
  if (recent.length === 0) return 0
  const sum = recent.reduce((acc, r) => acc + r.score, 0)
  return Math.round(sum / recent.length)
}

export function getAverageBedtime(records: SleepRecord[], days: number = 7): string {
  const recent = records.slice(-days).filter((r) => r.bedtime)
  if (recent.length === 0) return '--:--'

  let totalMinutes = 0
  for (const r of recent) {
    const date = new Date(r.bedtime)
    let hours = date.getHours()
    const minutes = date.getMinutes()
    if (hours < 12) hours += 24
    totalMinutes += hours * 60 + minutes
  }

  const avgMinutes = Math.round(totalMinutes / recent.length)
  let hours = Math.floor(avgMinutes / 60)
  const minutes = avgMinutes % 60
  if (hours >= 24) hours -= 24

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
}

export function getAverageWakeTime(records: SleepRecord[], days: number = 7): string {
  const recent = records.slice(-days).filter((r) => r.wakeTime)
  if (recent.length === 0) return '--:--'

  let totalMinutes = 0
  for (const r of recent) {
    const date = new Date(r.wakeTime)
    totalMinutes += date.getHours() * 60 + date.getMinutes()
  }

  const avgMinutes = Math.round(totalMinutes / recent.length)
  const hours = Math.floor(avgMinutes / 60)
  const minutes = avgMinutes % 60

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
}

export function getSleepStagesAverage(records: SleepRecord[], days: number = 7) {
  const recent = records.slice(-days).filter((r) => r.totalDuration > 0)
  if (recent.length === 0) {
    return { deep: 0, light: 0, rem: 0, awake: 0 }
  }

  const count = recent.length
  return {
    deep: Math.round(recent.reduce((acc, r) => acc + r.deepSleep, 0) / count),
    light: Math.round(recent.reduce((acc, r) => acc + r.lightSleep, 0) / count),
    rem: Math.round(recent.reduce((acc, r) => acc + r.remSleep, 0) / count),
    awake: Math.round(recent.reduce((acc, r) => acc + r.awakeTime, 0) / count),
  }
}

export function getSleepConsistency(records: SleepRecord[], days: number = 7): number {
  const recent = records.slice(-days).filter((r) => r.totalDuration > 0)
  if (recent.length < 2) return 0

  const durations = recent.map((r) => r.totalDuration)
  const avg = durations.reduce((a, b) => a + b, 0) / durations.length
  const variance = durations.reduce((acc, d) => acc + (d - avg) ** 2, 0) / durations.length
  const stdDev = Math.sqrt(variance)

  const consistency = Math.max(0, 100 - (stdDev / avg) * 100)
  return Math.round(consistency)
}

export function getSleepTrend(records: SleepRecord[], days: number = 7): 'up' | 'down' | 'stable' {
  const data = records.slice(-days).filter((r) => r.totalDuration > 0)
  if (data.length < 4) return 'stable'

  const mid = Math.floor(data.length / 2)
  const firstHalf = data.slice(0, mid)
  const secondHalf = data.slice(mid)

  const firstAvg = firstHalf.reduce((acc, r) => acc + r.totalDuration, 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((acc, r) => acc + r.totalDuration, 0) / secondHalf.length

  const change = ((secondAvg - firstAvg) / firstAvg) * 100

  if (change > 5) return 'up'
  if (change < -5) return 'down'
  return 'stable'
}

export function getSleepSummary(records: SleepRecord[], days: number = 7) {
  const data = records.slice(-days).filter((r) => r.totalDuration > 0)

  return {
    avgDuration: getAverageSleepDuration(records, days),
    avgDeepSleep: getAverageDeepSleep(records, days),
    avgScore: getAverageSleepScore(records, days),
    avgBedtime: getAverageBedtime(records, days),
    avgWakeTime: getAverageWakeTime(records, days),
    consistency: getSleepConsistency(records, days),
    stages: getSleepStagesAverage(records, days),
    trend: getSleepTrend(records, days),
    daysWithData: data.length,
  }
}

export default {
  getLatestSleep,
  getAverageSleepDuration,
  getAverageDeepSleep,
  getAverageSleepScore,
  getAverageBedtime,
  getAverageWakeTime,
  getSleepStagesAverage,
  getSleepConsistency,
  getSleepTrend,
  getSleepSummary,
}
