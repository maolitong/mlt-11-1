import type { CorrelationResult, DailyActivity, HeartRateRecord, SleepRecord, BodyMeasurement } from '@/types/health'

function pearsonCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length < 2) return 0

  const n = x.length
  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((acc, val, i) => acc + val * y[i], 0)
  const sumX2 = x.reduce((acc, val) => acc + val * val, 0)
  const sumY2 = y.reduce((acc, val) => acc + val * val, 0)

  const numerator = n * sumXY - sumX * sumY
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))

  if (denominator === 0) return 0

  return numerator / denominator
}

function classifyCorrelation(correlation: number): 'strong' | 'moderate' | 'weak' | 'none' {
  const abs = Math.abs(correlation)
  if (abs >= 0.7) return 'strong'
  if (abs >= 0.4) return 'moderate'
  if (abs >= 0.2) return 'weak'
  return 'none'
}

function generateDescription(
  metricA: string,
  metricB: string,
  correlation: number,
  strength: string,
): string {
  const direction = correlation > 0 ? '正相关' : '负相关'
  const strengthDesc: Record<string, string> = {
    strong: '强',
    moderate: '中等',
    weak: '弱',
    none: '无明显',
  }

  return `${metricA}与${metricB}呈现${strengthDesc[strength] || ''}${direction}关系（r=${correlation.toFixed(2)}）`
}

export function analyzeSleepVsRestingHR(
  sleepRecords: SleepRecord[],
  heartRates: HeartRateRecord[],
): CorrelationResult {
  const validData: { sleep: number; restingHR: number }[] = []

  for (const sleep of sleepRecords) {
    const hr = heartRates.find((h) => h.date === sleep.date)
    if (hr && hr.restingHR > 0 && sleep.totalDuration > 0) {
      validData.push({ sleep: sleep.totalDuration, restingHR: hr.restingHR })
    }
  }

  const correlation = pearsonCorrelation(
    validData.map((d) => d.sleep),
    validData.map((d) => d.restingHR),
  )

  const strength = classifyCorrelation(correlation)

  return {
    metricA: '睡眠时长',
    metricB: '静息心率',
    correlation: +correlation.toFixed(3),
    strength,
    description: generateDescription('睡眠时长', '静息心率', correlation, strength),
  }
}

export function analyzeStepsVsCalories(
  activities: DailyActivity[],
): CorrelationResult {
  const validData = activities.filter((a) => a.steps > 0 && a.calories > 0)

  const correlation = pearsonCorrelation(
    validData.map((a) => a.steps),
    validData.map((a) => a.calories),
  )

  const strength = classifyCorrelation(correlation)

  return {
    metricA: '步数',
    metricB: '消耗热量',
    correlation: +correlation.toFixed(3),
    strength,
    description: generateDescription('步数', '消耗热量', correlation, strength),
  }
}

export function analyzeSleepScoreVsActivity(
  sleepRecords: SleepRecord[],
  activities: DailyActivity[],
): CorrelationResult {
  const validData: { score: number; steps: number }[] = []

  for (const sleep of sleepRecords) {
    const activity = activities.find((a) => a.date === sleep.date)
    if (activity && sleep.score > 0) {
      validData.push({ score: sleep.score, steps: activity.steps })
    }
  }

  const correlation = pearsonCorrelation(
    validData.map((d) => d.score),
    validData.map((d) => d.steps),
  )

  const strength = classifyCorrelation(correlation)

  return {
    metricA: '睡眠质量',
    metricB: '次日活动量',
    correlation: +correlation.toFixed(3),
    strength,
    description: generateDescription('睡眠质量', '次日活动量', correlation, strength),
  }
}

export function analyzeWeightVsBMI(
  measurements: BodyMeasurement[],
): CorrelationResult {
  const validData = measurements.filter((m) => m.weight > 0 && m.bmi > 0)

  const correlation = pearsonCorrelation(
    validData.map((m) => m.weight),
    validData.map((m) => m.bmi),
  )

  const strength = classifyCorrelation(correlation)

  return {
    metricA: '体重',
    metricB: 'BMI',
    correlation: +correlation.toFixed(3),
    strength,
    description: generateDescription('体重', 'BMI', correlation, strength),
  }
}

export function getAllCorrelations(
  activities: DailyActivity[],
  heartRates: HeartRateRecord[],
  sleepRecords: SleepRecord[],
  bodyMeasurements: BodyMeasurement[],
): CorrelationResult[] {
  return [
    analyzeSleepVsRestingHR(sleepRecords, heartRates),
    analyzeStepsVsCalories(activities),
    analyzeSleepScoreVsActivity(sleepRecords, activities),
    analyzeWeightVsBMI(bodyMeasurements),
  ]
}

export default {
  analyzeSleepVsRestingHR,
  analyzeStepsVsCalories,
  analyzeSleepScoreVsActivity,
  analyzeWeightVsBMI,
  getAllCorrelations,
}
