import type { BodyMeasurement } from '@/types/health'

export function getLatestMeasurement(measurements: BodyMeasurement[]): BodyMeasurement | undefined {
  return measurements[measurements.length - 1]
}

export function getWeightTrend(measurements: BodyMeasurement[], days: number = 30): number {
  const recent = measurements.slice(-Math.ceil(days / 3))
  if (recent.length < 2) return 0

  const first = recent[0]
  const last = recent[recent.length - 1]

  return +(last.weight - first.weight).toFixed(1)
}

export function getAverageBMI(measurements: BodyMeasurement[], days: number = 30): number {
  const recent = measurements.slice(-Math.ceil(days / 3)).filter((m) => m.bmi > 0)
  if (recent.length === 0) return 0

  const sum = recent.reduce((acc, m) => acc + m.bmi, 0)
  return +(sum / recent.length).toFixed(1)
}

export function getAverageBodyFat(measurements: BodyMeasurement[], days: number = 30): number {
  const recent = measurements
    .slice(-Math.ceil(days / 3))
    .filter((m) => m.bodyFat !== undefined && m.bodyFat > 0)
  if (recent.length === 0) return 0

  const sum = recent.reduce((acc, m) => acc + (m.bodyFat || 0), 0)
  return +(sum / recent.length).toFixed(1)
}

export function calculateBMI(weight: number, height: number): number {
  if (height <= 0) return 0
  const heightM = height / 100
  return +(weight / (heightM * heightM)).toFixed(1)
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return '偏瘦'
  if (bmi < 24) return '正常'
  if (bmi < 28) return '超重'
  return '肥胖'
}

export function getWeightChangePercent(measurements: BodyMeasurement[], days: number = 30): number {
  const recent = measurements.slice(-Math.ceil(days / 3))
  if (recent.length < 2) return 0

  const first = recent[0]
  const last = recent[recent.length - 1]

  return +(((last.weight - first.weight) / first.weight) * 100).toFixed(1)
}

export function getBodySummary(measurements: BodyMeasurement[], days: number = 30) {
  const latest = getLatestMeasurement(measurements)

  return {
    latestWeight: latest?.weight || 0,
    latestBMI: latest?.bmi || 0,
    latestBodyFat: latest?.bodyFat || 0,
    latestMuscleMass: latest?.muscleMass || 0,
    weightTrend: getWeightTrend(measurements, days),
    weightChangePercent: getWeightChangePercent(measurements, days),
    avgBMI: getAverageBMI(measurements, days),
    avgBodyFat: getAverageBodyFat(measurements, days),
    bmiCategory: latest ? getBMICategory(latest.bmi) : '未知',
  }
}

export default {
  getLatestMeasurement,
  getWeightTrend,
  getAverageBMI,
  getAverageBodyFat,
  calculateBMI,
  getBMICategory,
  getWeightChangePercent,
  getBodySummary,
}
