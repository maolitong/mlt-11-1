import type { DataAdapter, HealthData, DailyActivity } from '@/types/health'
import Papa from 'papaparse'

const csvFieldMapping: Record<string, keyof DailyActivity | string> = {
  date: 'date',
  Date: 'date',
  steps: 'steps',
  Steps: 'steps',
  step_count: 'steps',
  distance: 'distance',
  Distance: 'distance',
  distance_meters: 'distance',
  calories: 'calories',
  Calories: 'calories',
  energy_burned: 'calories',
  active_minutes: 'activeMinutes',
  activeMinutes: 'activeMinutes',
  floors: 'floorsClimbed',
  floors_climbed: 'floorsClimbed',
}

function mapRow(row: Record<string, string>): Partial<DailyActivity> {
  const result: Record<string, number | string> = {}

  for (const [csvField, schemaField] of Object.entries(csvFieldMapping)) {
    if (row[csvField] !== undefined) {
      const value = row[csvField]
      if (schemaField === 'date') {
        result[schemaField] = value
      } else {
        result[schemaField as string] = parseFloat(value) || 0
      }
    }
  }

  return result as Partial<DailyActivity>
}

export const csvAdapter: DataAdapter = {
  type: 'csv',
  name: 'CSV 文件',

  validate(rawData: unknown): boolean {
    if (typeof rawData === 'string') {
      return rawData.includes(',') && rawData.includes('\n')
    }
    return false
  },

  parse(rawData: unknown): Partial<HealthData> {
    if (typeof rawData !== 'string') {
      return {}
    }

    const result = Papa.parse<Record<string, string>>(rawData, {
      header: true,
      skipEmptyLines: true,
    })

    if (result.errors.length > 0) {
      console.warn('CSV 解析警告:', result.errors)
    }

    const activities: DailyActivity[] = result.data
      .map((row) => mapRow(row))
      .filter((item): item is DailyActivity => !!item.date && typeof item.steps === 'number')

    return {
      activities,
    }
  },
}

export default csvAdapter
