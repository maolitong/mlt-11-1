import type { Goal, GoalType, GoalPeriod, HealthData } from '@/types/health'

const defaultGoals: Goal[] = [
  { type: 'steps', targetValue: 10000, period: 'day', unit: '步' },
  { type: 'distance', targetValue: 7000, period: 'day', unit: '米' },
  { type: 'calories', targetValue: 500, period: 'day', unit: '千卡' },
  { type: 'activeMinutes', targetValue: 60, period: 'day', unit: '分钟' },
  { type: 'sleep', targetValue: 480, period: 'day', unit: '分钟' },
  { type: 'weight', targetValue: 68, period: 'month', unit: 'kg' },
  { type: 'workouts', targetValue: 12, period: 'month', unit: '次' },
]

export function getDefaultGoals(): Goal[] {
  return [...defaultGoals]
}

export function calculateGoalProgress(
  goal: Goal,
  data: HealthData,
): { current: number; progress: number; achieved: boolean } {
  let current = 0
  const today = new Date().toISOString().split('T')[0]

  switch (goal.type) {
    case 'steps': {
      const todayActivity = data.activities.find((a) => a.date === today)
      current = todayActivity?.steps || 0
      break
    }
    case 'distance': {
      const todayActivity = data.activities.find((a) => a.date === today)
      current = todayActivity?.distance || 0
      break
    }
    case 'calories': {
      const todayActivity = data.activities.find((a) => a.date === today)
      current = todayActivity?.calories || 0
      break
    }
    case 'activeMinutes': {
      const todayActivity = data.activities.find((a) => a.date === today)
      current = todayActivity?.activeMinutes || 0
      break
    }
    case 'sleep': {
      const todaySleep = data.sleepRecords.find((s) => s.date === today)
      current = todaySleep?.totalDuration || 0
      break
    }
    case 'weight': {
      const latest = data.bodyMeasurements[data.bodyMeasurements.length - 1]
      current = latest?.weight || 0
      break
    }
    case 'workouts': {
      const now = new Date()
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      current = data.workouts.filter((w) => new Date(w.startTime) >= monthStart).length
      break
    }
    default:
      current = 0
  }

  const progress = goal.targetValue > 0 ? (current / goal.targetValue) * 100 : 0
  const achieved = progress >= 100

  return { current, progress: Math.min(progress, 100), achieved }
}

export function updateGoal(
  goals: Goal[],
  type: GoalType,
  targetValue: number,
): Goal[] {
  return goals.map((g) =>
    g.type === type ? { ...g, targetValue } : g,
  )
}

export function addGoal(
  goals: Goal[],
  goal: Goal,
): Goal[] {
  const existing = goals.find((g) => g.type === goal.type && g.period === goal.period)
  if (existing) {
    return updateGoal(goals, goal.type, goal.targetValue)
  }
  return [...goals, goal]
}

export function removeGoal(
  goals: Goal[],
  type: GoalType,
): Goal[] {
  return goals.filter((g) => g.type !== type)
}

export function getGoalByType(goals: Goal[], type: GoalType): Goal | undefined {
  return goals.find((g) => g.type === type)
}

export function getGoalsByPeriod(goals: Goal[], period: GoalPeriod): Goal[] {
  return goals.filter((g) => g.period === period)
}

export function getGoalAchievementRate(
  goal: Goal,
  data: HealthData,
  days: number = 30,
): number {
  if (goal.period !== 'day') return 0

  const recent = data.activities.slice(-days)
  let achievedDays = 0

  for (const activity of recent) {
    let current = 0
    switch (goal.type) {
      case 'steps':
        current = activity.steps
        break
      case 'distance':
        current = activity.distance
        break
      case 'calories':
        current = activity.calories
        break
      case 'activeMinutes':
        current = activity.activeMinutes
        break
      default:
        continue
    }
    if (current >= goal.targetValue) {
      achievedDays++
    }
  }

  return Math.round((achievedDays / recent.length) * 100)
}

export default {
  getDefaultGoals,
  calculateGoalProgress,
  updateGoal,
  addGoal,
  removeGoal,
  getGoalByType,
  getGoalsByPeriod,
  getGoalAchievementRate,
}
