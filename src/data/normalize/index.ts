import type {
  HealthData,
  DailyActivity,
  HeartRateRecord,
  SleepRecord,
  BodyMeasurement,
  Workout,
  Goal,
} from '@/types/health'

function fillMissingActivities(activities: DailyActivity[]): DailyActivity[] {
  if (activities.length === 0) return []

  const sorted = [...activities].sort((a, b) => a.date.localeCompare(b.date))
  const map = new Map(sorted.map((a) => [a.date, a]))

  const startDate = new Date(sorted[0].date)
  const endDate = new Date(sorted[sorted.length - 1].date)
  const result: DailyActivity[] = []

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    const existing = map.get(dateStr)
    if (existing) {
      result.push(existing)
    } else {
      result.push({
        date: dateStr,
        steps: 0,
        distance: 0,
        calories: 0,
        activeMinutes: 0,
        floorsClimbed: 0,
      })
    }
  }

  return result
}

function fillMissingHeartRates(records: HeartRateRecord[]): HeartRateRecord[] {
  if (records.length === 0) return []

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const map = new Map(sorted.map((r) => [r.date, r]))

  const startDate = new Date(sorted[0].date)
  const endDate = new Date(sorted[sorted.length - 1].date)
  const result: HeartRateRecord[] = []

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    const existing = map.get(dateStr)
    if (existing) {
      result.push(existing)
    } else {
      result.push({
        date: dateStr,
        restingHR: 0,
        averageHR: 0,
        maxHR: 0,
        zones: [],
      })
    }
  }

  return result
}

function fillMissingSleepRecords(records: SleepRecord[]): SleepRecord[] {
  if (records.length === 0) return []

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const map = new Map(sorted.map((r) => [r.date, r]))

  const startDate = new Date(sorted[0].date)
  const endDate = new Date(sorted[sorted.length - 1].date)
  const result: SleepRecord[] = []

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    const existing = map.get(dateStr)
    if (existing) {
      result.push(existing)
    } else {
      result.push({
        date: dateStr,
        totalDuration: 0,
        deepSleep: 0,
        lightSleep: 0,
        remSleep: 0,
        awakeTime: 0,
        bedtime: `${dateStr} 23:00:00`,
        wakeTime: `${dateStr} 07:00:00`,
        score: 0,
      })
    }
  }

  return result
}

function normalizeActivityUnits(activity: DailyActivity): DailyActivity {
  return {
    ...activity,
    steps: Math.round(activity.steps),
    distance: Math.round(activity.distance),
    calories: Math.round(activity.calories),
    activeMinutes: Math.round(activity.activeMinutes),
  }
}

function mergeHealthData(
  existing: Partial<HealthData>,
  incoming: Partial<HealthData>,
): Partial<HealthData> {
  const merged: Partial<HealthData> = {}

  if (incoming.activities || existing.activities) {
    const allActivities = [...(existing.activities || []), ...(incoming.activities || [])]
    const activityMap = new Map<string, DailyActivity>()

    for (const a of allActivities) {
      const existing = activityMap.get(a.date)
      if (existing) {
        activityMap.set(a.date, {
          ...existing,
          steps: existing.steps + a.steps,
          distance: existing.distance + a.distance,
          calories: existing.calories + a.calories,
          activeMinutes: existing.activeMinutes + a.activeMinutes,
          floorsClimbed: (existing.floorsClimbed || 0) + (a.floorsClimbed || 0),
        })
      } else {
        activityMap.set(a.date, { ...a })
      }
    }

    merged.activities = Array.from(activityMap.values()).sort((a, b) => a.date.localeCompare(b.date))
  }

  if (incoming.heartRates || existing.heartRates) {
    merged.heartRates = incoming.heartRates || existing.heartRates
  }

  if (incoming.sleepRecords || existing.sleepRecords) {
    merged.sleepRecords = incoming.sleepRecords || existing.sleepRecords
  }

  if (incoming.bodyMeasurements || existing.bodyMeasurements) {
    merged.bodyMeasurements = incoming.bodyMeasurements || existing.bodyMeasurements
  }

  if (incoming.workouts || existing.workouts) {
    merged.workouts = [...(existing.workouts || []), ...(incoming.workouts || [])]
  }

  return merged
}

export function normalizeData(data: Partial<HealthData>): HealthData {
  const activities = fillMissingActivities((data.activities || []).map(normalizeActivityUnits))
  const heartRates = fillMissingHeartRates(data.heartRates || [])
  const sleepRecords = fillMissingSleepRecords(data.sleepRecords || [])
  const bodyMeasurements = [...(data.bodyMeasurements || [])].sort((a, b) => a.date.localeCompare(b.date))
  const workouts = [...(data.workouts || [])].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
  )

  return {
    source: data.source || { type: 'stub', name: '未知来源' },
    lastSync: data.lastSync || new Date().toISOString(),
    activities,
    heartRates,
    sleepRecords,
    bodyMeasurements,
    workouts,
    goals: data.goals || [],
  }
}

export function mergeAndNormalize(
  existing: Partial<HealthData>,
  incoming: Partial<HealthData>,
): HealthData {
  const merged = mergeHealthData(existing, incoming)
  return normalizeData(merged)
}

export function validateData(data: Partial<HealthData>): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (data.activities) {
    for (const activity of data.activities) {
      if (!activity.date) errors.push('活动记录缺少日期')
      if (activity.steps < 0) errors.push(`步数不能为负数: ${activity.date}`)
      if (activity.distance < 0) errors.push(`距离不能为负数: ${activity.date}`)
    }
  }

  if (data.heartRates) {
    for (const hr of data.heartRates) {
      if (!hr.date) errors.push('心率记录缺少日期')
      if (hr.restingHR < 0 || hr.restingHR > 250) errors.push(`静息心率异常: ${hr.date}`)
    }
  }

  if (data.sleepRecords) {
    for (const sleep of data.sleepRecords) {
      if (!sleep.date) errors.push('睡眠记录缺少日期')
      if (sleep.totalDuration < 0) errors.push(`睡眠时长不能为负数: ${sleep.date}`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export default normalizeData
