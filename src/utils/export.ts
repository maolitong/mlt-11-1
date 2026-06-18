import type { HealthData } from '@/types/health'
import Papa from 'papaparse'

export function exportToJSON(data: HealthData, filename: string = 'health-data.json'): void {
  const jsonStr = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportActivitiesToCSV(data: HealthData, filename: string = 'activities.csv'): void {
  const csv = Papa.unparse(data.activities)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportHeartRateToCSV(data: HealthData, filename: string = 'heart-rate.csv'): void {
  const records = data.heartRates.map(({ zones, hrSamples, ...rest }) => rest)
  const csv = Papa.unparse(records)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportSleepToCSV(data: HealthData, filename: string = 'sleep.csv'): void {
  const records = data.sleepRecords.map(({ stages, ...rest }) => rest)
  const csv = Papa.unparse(records)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportWorkoutsToCSV(data: HealthData, filename: string = 'workouts.csv'): void {
  const records = data.workouts.map(({ samples, ...rest }) => rest)
  const csv = Papa.unparse(records)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export type ExportFormat = 'json' | 'csv'
export type ExportDataType = 'all' | 'activities' | 'heartRate' | 'sleep' | 'workouts' | 'body'

export function exportData(
  data: HealthData,
  format: ExportFormat,
  dataType: ExportDataType = 'all',
): void {
  const dateStr = new Date().toISOString().split('T')[0]

  if (format === 'json') {
    let exportData: Partial<HealthData> = data
    if (dataType !== 'all') {
      const typeMap: Record<ExportDataType, keyof HealthData> = {
        all: 'activities',
        activities: 'activities',
        heartRate: 'heartRates',
        sleep: 'sleepRecords',
        workouts: 'workouts',
        body: 'bodyMeasurements',
      }
      if (typeMap[dataType]) {
        exportData = { [typeMap[dataType]]: data[typeMap[dataType] as keyof HealthData] }
      }
    }
    exportToJSON(data, `health-data-${dateStr}.json`)
    return
  }

  if (format === 'csv') {
    switch (dataType) {
      case 'activities':
        exportActivitiesToCSV(data, `activities-${dateStr}.csv`)
        break
      case 'heartRate':
        exportHeartRateToCSV(data, `heart-rate-${dateStr}.csv`)
        break
      case 'sleep':
        exportSleepToCSV(data, `sleep-${dateStr}.csv`)
        break
      case 'workouts':
        exportWorkoutsToCSV(data, `workouts-${dateStr}.csv`)
        break
      case 'all':
      default:
        exportActivitiesToCSV(data, `activities-${dateStr}.csv`)
        break
    }
  }
}

export default {
  exportToJSON,
  exportActivitiesToCSV,
  exportHeartRateToCSV,
  exportSleepToCSV,
  exportWorkoutsToCSV,
  exportData,
}
