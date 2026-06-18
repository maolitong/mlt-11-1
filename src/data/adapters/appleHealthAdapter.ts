import type { DataAdapter, HealthData, HeartRateRecord, SleepRecord, DailyActivity, Workout } from '@/types/health'

const typeMapping: Record<string, keyof HealthData> = {
  StepCount: 'activities',
  DistanceWalkingRunning: 'activities',
  ActiveEnergyBurned: 'activities',
  AppleExerciseTime: 'activities',
  HeartRate: 'heartRates',
  RestingHeartRate: 'heartRates',
  HeartRateVariabilitySDNN: 'heartRates',
  SleepAnalysis: 'sleepRecords',
  BodyMass: 'bodyMeasurements',
  BodyFatPercentage: 'bodyMeasurements',
}

function extractDate(record: Record<string, string>): string {
  const dateStr = record.startDate || record.creationDate || record.endDate || ''
  return dateStr.split(' ')[0]
}

function parseValue(value: string): number {
  return parseFloat(value) || 0
}

export const appleHealthAdapter: DataAdapter = {
  type: 'apple-health',
  name: 'Apple Health 导出',

  validate(rawData: unknown): boolean {
    if (typeof rawData === 'string') {
      return rawData.includes('HealthData') || rawData.includes('Record')
    }
    if (typeof rawData === 'object' && rawData !== null) {
      return 'HealthData' in rawData || 'records' in rawData
    }
    return false
  },

  parse(rawData: unknown): Partial<HealthData> {
    const records: Array<Record<string, string>> = []

    if (typeof rawData === 'object' && rawData !== null) {
      const data = rawData as { records?: Array<Record<string, string>>; HealthData?: unknown }
      if (Array.isArray(data.records)) {
        records.push(...data.records)
      }
    }

    const activityMap = new Map<string, DailyActivity>()
    const hrMap = new Map<string, HeartRateRecord>()
    const sleepMap = new Map<string, SleepRecord>()

    for (const record of records) {
      const type = record.type
      const date = extractDate(record)
      const value = parseValue(record.value || '0')

      if (!date) continue

      if (type === 'StepCount') {
        const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
        existing.steps += value
        activityMap.set(date, existing)
      }

      if (type === 'DistanceWalkingRunning') {
        const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
        existing.distance += value * 1000
        activityMap.set(date, existing)
      }

      if (type === 'ActiveEnergyBurned') {
        const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
        existing.calories += value
        activityMap.set(date, existing)
      }

      if (type === 'AppleExerciseTime') {
        const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
        existing.activeMinutes += value
        activityMap.set(date, existing)
      }

      if (type === 'RestingHeartRate') {
        const existing = hrMap.get(date) || { date, restingHR: value, averageHR: 0, maxHR: 0, zones: [], hrv: 0 }
        existing.restingHR = value
        hrMap.set(date, existing)
      }
    }

    const activities = Array.from(activityMap.values()).sort((a, b) => a.date.localeCompare(b.date))
    const heartRates = Array.from(hrMap.values()).sort((a, b) => a.date.localeCompare(b.date))
    const sleepRecords = Array.from(sleepMap.values()).sort((a, b) => a.date.localeCompare(b.date))

    return {
      activities,
      heartRates,
      sleepRecords,
    }
  },
}

export default appleHealthAdapter
