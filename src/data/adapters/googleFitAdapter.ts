import type { DataAdapter, HealthData, DailyActivity, HeartRateRecord } from '@/types/health'

const dataTypeMapping: Record<string, keyof HealthData> = {
  'com.google.step_count.delta': 'activities',
  'com.google.distance.delta': 'activities',
  'com.google.calories.expended': 'activities',
  'com.google.heart_rate.bpm': 'heartRates',
  'com.google.sleep.segment': 'sleepRecords',
  'com.google.weight': 'bodyMeasurements',
}

function extractDateFromNanos(nanos: string): string {
  const millis = parseInt(nanos) / 1_000_000
  const date = new Date(millis)
  return date.toISOString().split('T')[0]
}

function getValueFromPoint(point: Record<string, unknown>): number {
  const value = point.value as Array<Record<string, unknown>> | undefined
  if (Array.isArray(value) && value.length > 0) {
    const v = value[0]
    return (v.intVal as number) || (v.fpVal as number) || 0
  }
  return 0
}

export const googleFitAdapter: DataAdapter = {
  type: 'google-fit',
  name: 'Google Fit 导出',

  validate(rawData: unknown): boolean {
    if (typeof rawData === 'object' && rawData !== null) {
      const data = rawData as Record<string, unknown>
      return 'dataSource' in data || 'bucket' in data || 'point' in data
    }
    return false
  },

  parse(rawData: unknown): Partial<HealthData> {
    const activityMap = new Map<string, DailyActivity>()
    const hrMap = new Map<string, HeartRateRecord>()

    if (typeof rawData === 'object' && rawData !== null) {
      const data = rawData as Record<string, unknown>
      const bucket = data.bucket as Array<Record<string, unknown>> | undefined

      if (Array.isArray(bucket)) {
        for (const b of bucket) {
          const datasets = b.dataset as Array<Record<string, unknown>> | undefined
          if (Array.isArray(datasets)) {
            for (const dataset of datasets) {
              const points = dataset.point as Array<Record<string, unknown>> | undefined
              if (Array.isArray(points)) {
                for (const point of points) {
                  const startTimeNanos = point.startTimeNanos as string
                  const date = startTimeNanos ? extractDateFromNanos(startTimeNanos) : ''
                  if (!date) continue

                  const value = getValueFromPoint(point)
                  const dataTypeName = (point.dataTypeName as string) || ''

                  if (dataTypeName.includes('step_count')) {
                    const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
                    existing.steps += value
                    activityMap.set(date, existing)
                  }

                  if (dataTypeName.includes('distance')) {
                    const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
                    existing.distance += value
                    activityMap.set(date, existing)
                  }

                  if (dataTypeName.includes('calories')) {
                    const existing = activityMap.get(date) || { date, steps: 0, distance: 0, calories: 0, activeMinutes: 0 }
                    existing.calories += value
                    activityMap.set(date, existing)
                  }

                  if (dataTypeName.includes('heart_rate')) {
                    const existing = hrMap.get(date) || { date, restingHR: 0, averageHR: 0, maxHR: 0, zones: [] }
                    if (value > 0) {
                      if (existing.maxHR === 0 || value > existing.maxHR) {
                        existing.maxHR = value
                      }
                      existing.averageHR = existing.averageHR > 0 ? (existing.averageHR + value) / 2 : value
                    }
                    hrMap.set(date, existing)
                  }
                }
              }
            }
          }
        }
      }
    }

    const activities = Array.from(activityMap.values()).sort((a, b) => a.date.localeCompare(b.date))
    const heartRates = Array.from(hrMap.values()).sort((a, b) => a.date.localeCompare(b.date))

    return {
      activities,
      heartRates,
    }
  },
}

export default googleFitAdapter
