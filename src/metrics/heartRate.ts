import type { HeartRateRecord, HrZone } from '@/types/health'

export function getLatestHeartRate(records: HeartRateRecord[]): HeartRateRecord | undefined {
  return records[records.length - 1]
}

export function getRestingHRAverage(records: HeartRateRecord[], days: number = 7): number {
  const recent = records.slice(-days).filter((r) => r.restingHR > 0)
  if (recent.length === 0) return 0
  const sum = recent.reduce((acc, r) => acc + r.restingHR, 0)
  return Math.round(sum / recent.length)
}

export function getAverageHR(records: HeartRateRecord[], days: number = 7): number {
  const recent = records.slice(-days).filter((r) => r.averageHR > 0)
  if (recent.length === 0) return 0
  const sum = recent.reduce((acc, r) => acc + r.averageHR, 0)
  return Math.round(sum / recent.length)
}

export function getMaxHROfPeriod(records: HeartRateRecord[], days: number = 7): number {
  const recent = records.slice(-days)
  if (recent.length === 0) return 0
  return Math.max(...recent.map((r) => r.maxHR))
}

export function getHRAverageByZone(records: HeartRateRecord[], days: number = 7): HrZone[] {
  const recent = records.slice(-days)
  if (recent.length === 0) return []

  const zoneMap = new Map<string, { name: string; min: number; max: number; duration: number; color: string }>()

  for (const record of recent) {
    for (const zone of record.zones) {
      const existing = zoneMap.get(zone.name)
      if (existing) {
        existing.duration += zone.duration
      } else {
        zoneMap.set(zone.name, { ...zone })
      }
    }
  }

  return Array.from(zoneMap.values()).sort((a, b) => a.min - b.min)
}

export function getHRVTrend(records: HeartRateRecord[], days: number = 7): 'up' | 'down' | 'stable' {
  const data = records.slice(-days).filter((r) => r.hrv !== undefined && r.hrv > 0)
  if (data.length < 2) return 'stable'

  const mid = Math.floor(data.length / 2)
  const firstHalf = data.slice(0, mid)
  const secondHalf = data.slice(mid)

  const firstAvg = firstHalf.reduce((acc, r) => acc + (r.hrv || 0), 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((acc, r) => acc + (r.hrv || 0), 0) / secondHalf.length

  const change = ((secondAvg - firstAvg) / firstAvg) * 100

  if (change > 10) return 'up'
  if (change < -10) return 'down'
  return 'stable'
}

export function getRestingHRTrend(records: HeartRateRecord[], days: number = 7): 'up' | 'down' | 'stable' {
  const data = records.slice(-days).filter((r) => r.restingHR > 0)
  if (data.length < 2) return 'stable'

  const mid = Math.floor(data.length / 2)
  const firstHalf = data.slice(0, mid)
  const secondHalf = data.slice(mid)

  const firstAvg = firstHalf.reduce((acc, r) => acc + r.restingHR, 0) / firstHalf.length
  const secondAvg = secondHalf.reduce((acc, r) => acc + r.restingHR, 0) / secondHalf.length

  const change = ((secondAvg - firstAvg) / firstAvg) * 100

  if (change > 5) return 'up'
  if (change < -5) return 'down'
  return 'stable'
}

export function getHeartRateSummary(records: HeartRateRecord[], days: number = 7) {
  const data = records.slice(-days)
  const validRecords = data.filter((r) => r.restingHR > 0)

  if (validRecords.length === 0) {
    return {
      avgRestingHR: 0,
      avgHR: 0,
      maxHR: 0,
      avgHRV: 0,
      zones: [] as HrZone[],
    }
  }

  const avgRestingHR = Math.round(
    validRecords.reduce((acc, r) => acc + r.restingHR, 0) / validRecords.length,
  )
  const avgHR = Math.round(
    validRecords.reduce((acc, r) => acc + r.averageHR, 0) / validRecords.length,
  )
  const maxHR = Math.max(...validRecords.map((r) => r.maxHR))
  const avgHRV = Math.round(
    validRecords.filter((r) => r.hrv).reduce((acc, r) => acc + (r.hrv || 0), 0) /
      validRecords.filter((r) => r.hrv).length || 0,
  )

  return {
    avgRestingHR,
    avgHR,
    maxHR,
    avgHRV,
    zones: getHRAverageByZone(records, days),
  }
}

export default {
  getLatestHeartRate,
  getRestingHRAverage,
  getAverageHR,
  getMaxHROfPeriod,
  getHRAverageByZone,
  getHRVTrend,
  getRestingHRTrend,
  getHeartRateSummary,
}
