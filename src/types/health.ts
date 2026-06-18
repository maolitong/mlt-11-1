export interface DailyActivity {
  date: string
  steps: number
  distance: number
  calories: number
  activeMinutes: number
  floorsClimbed?: number
}

export interface HrZone {
  name: string
  min: number
  max: number
  duration: number
  color: string
}

export interface HeartRateRecord {
  date: string
  restingHR: number
  averageHR: number
  maxHR: number
  minHR?: number
  hrSamples?: HrSample[]
  zones: HrZone[]
  hrv?: number
}

export interface HrSample {
  time: string
  value: number
}

export type SleepStage = 'deep' | 'light' | 'rem' | 'awake'

export interface SleepStageEntry {
  stage: SleepStage
  startTime: string
  endTime: string
  duration: number
}

export interface SleepRecord {
  date: string
  totalDuration: number
  deepSleep: number
  lightSleep: number
  remSleep: number
  awakeTime: number
  bedtime: string
  wakeTime: string
  score: number
  stages?: SleepStageEntry[]
}

export interface BodyMeasurement {
  date: string
  weight: number
  height?: number
  bmi: number
  bodyFat?: number
  muscleMass?: number
}

export interface WorkoutSample {
  time: string
  heartRate?: number
  pace?: number
  distance?: number
  speed?: number
  elevation?: number
}

export type WorkoutType =
  | 'running'
  | 'walking'
  | 'cycling'
  | 'swimming'
  | 'yoga'
  | 'strength'
  | 'hiit'
  | 'other'

export interface Workout {
  id: string
  type: WorkoutType
  name?: string
  startTime: string
  endTime: string
  duration: number
  distance?: number
  calories: number
  avgHR?: number
  maxHR?: number
  avgPace?: number
  avgSpeed?: number
  elevationGain?: number
  samples?: WorkoutSample[]
}

export type GoalType =
  | 'steps'
  | 'distance'
  | 'calories'
  | 'activeMinutes'
  | 'sleep'
  | 'weight'
  | 'bodyFat'
  | 'workouts'

export type GoalPeriod = 'day' | 'week' | 'month'

export interface Goal {
  type: GoalType
  targetValue: number
  currentValue?: number
  period: GoalPeriod
  unit: string
}

export type DataSourceType = 'csv' | 'apple-health' | 'google-fit' | 'stub'

export interface DataSource {
  type: DataSourceType
  name: string
  lastSync?: string
}

export interface HealthData {
  source: DataSource
  lastSync: string
  activities: DailyActivity[]
  heartRates: HeartRateRecord[]
  sleepRecords: SleepRecord[]
  bodyMeasurements: BodyMeasurement[]
  workouts: Workout[]
  goals: Goal[]
}

export interface DataAdapter {
  type: DataSourceType
  name: string
  parse: (rawData: unknown) => Partial<HealthData>
  validate: (rawData: unknown) => boolean
}

export interface TrendAnalysis {
  metric: string
  direction: 'up' | 'down' | 'stable'
  change: number
  changePercent: number
  period: string
}

export interface Insight {
  id: string
  type: 'positive' | 'warning' | 'info' | 'achievement'
  title: string
  description: string
  metric?: string
  date?: string
}

export interface CorrelationResult {
  metricA: string
  metricB: string
  correlation: number
  strength: 'strong' | 'moderate' | 'weak' | 'none'
  description: string
}

export type ExportDataType = 'all' | 'activities' | 'heartRate' | 'sleep' | 'workouts' | 'body'
