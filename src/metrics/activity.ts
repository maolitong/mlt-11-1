import type { DailyActivity } from '@/types/health'
import { subDays, format } from 'date-fns'

export function getTodayActivity(activities: DailyActivity[]): DailyActivity | undefined {
  const today = format(new Date(), 'yyyy-MM-dd')
  return activities.find((a) => a.date === today)
}

export function getAverageSteps(activities: DailyActivity[], days: number = 7): number {
  const recent = activities.slice(-days)
  if (recent.length === 0) return 0
  const sum = recent.reduce((acc, a) => acc + a.steps, 0)
  return Math.round(sum / recent.length)
}

export function getTotalDistance(activities: DailyActivity[], days?: number): number {
  const data = days ? activities.slice(-days) : activities
  return data.reduce((acc, a) => acc + a.distance, 0)
}

export function getTotalCalories(activities: DailyActivity[], days?: number): number {
  const data = days ? activities.slice(-days) : activities
  return data.reduce((acc, a) => acc + a.calories, 0)
}

export function getTotalActiveMinutes(activities: DailyActivity[], days?: number): number {
  const data = days ? activities.slice(-days) : activities
  return data.reduce((acc, a) => acc + a.activeMinutes, 0)
}

export function getGoalStreak(activities: DailyActivity[], goal: number): number {
  let streak = 0
  for (let i = activities.length - 1; i >= 0; i--) {
    if (activities[i].steps >= goal) {
      streak++
    } else {
      break
    }
  }
  return streak
}

export function getDaysMetGoal(activities: DailyActivity[], goal: number, days: number = 30): number {
  const recent = activities.slice(-days)
  return recent.filter((a) => a.steps >= goal).length
}

export function getStepsTrend(activities: DailyActivity[], days: number = 7): 'up' | 'down' | 'stable' {
  if (activities.length < days * 2) return 'stable'

  const recent = activities.slice(-days)
  const previous = activities.slice(-days * 2, -days)

  const recentAvg = recent.reduce((acc, a) => acc + a.steps, 0) / recent.length
  const previousAvg = previous.reduce((acc, a) => acc + a.steps, 0) / previous.length

  const changePercent = ((recentAvg - previousAvg) / previousAvg) * 100

  if (changePercent > 5) return 'up'
  if (changePercent < -5) return 'down'
  return 'stable'
}

export function getActivitySummary(activities: DailyActivity[], days: number = 7) {
  const data = activities.slice(-days)
  if (data.length === 0) {
    return {
      avgSteps: 0,
      avgDistance: 0,
      avgCalories: 0,
      avgActiveMinutes: 0,
      totalSteps: 0,
      totalDistance: 0,
      totalCalories: 0,
      totalActiveMinutes: 0,
    }
  }

  const totalSteps = data.reduce((acc, a) => acc + a.steps, 0)
  const totalDistance = data.reduce((acc, a) => acc + a.distance, 0)
  const totalCalories = data.reduce((acc, a) => acc + a.calories, 0)
  const totalActiveMinutes = data.reduce((acc, a) => acc + a.activeMinutes, 0)

  return {
    avgSteps: Math.round(totalSteps / data.length),
    avgDistance: Math.round(totalDistance / data.length),
    avgCalories: Math.round(totalCalories / data.length),
    avgActiveMinutes: Math.round(totalActiveMinutes / data.length),
    totalSteps,
    totalDistance,
    totalCalories,
    totalActiveMinutes,
  }
}

export function getWeeklyActivityData(activities: DailyActivity[]): DailyActivity[] {
  return activities.slice(-7)
}

export function getMonthlyActivityData(activities: DailyActivity[]): DailyActivity[] {
  return activities.slice(-30)
}

export function compareToPreviousPeriod(
  activities: DailyActivity[],
  days: number = 7,
): {
  stepsChange: number
  stepsChangePercent: number
  caloriesChange: number
  caloriesChangePercent: number
} {
  if (activities.length < days * 2) {
    return {
      stepsChange: 0,
      stepsChangePercent: 0,
      caloriesChange: 0,
      caloriesChangePercent: 0,
    }
  }

  const current = activities.slice(-days)
  const previous = activities.slice(-days * 2, -days)

  const currentSteps = current.reduce((acc, a) => acc + a.steps, 0)
  const previousSteps = previous.reduce((acc, a) => acc + a.steps, 0)
  const currentCalories = current.reduce((acc, a) => acc + a.calories, 0)
  const previousCalories = previous.reduce((acc, a) => acc + a.calories, 0)

  return {
    stepsChange: currentSteps - previousSteps,
    stepsChangePercent: previousSteps > 0
      ? Math.round(((currentSteps - previousSteps) / previousSteps) * 100)
      : 0,
    caloriesChange: currentCalories - previousCalories,
    caloriesChangePercent: previousCalories > 0
      ? Math.round(((currentCalories - previousCalories) / previousCalories) * 100)
      : 0,
  }
}

export default {
  getTodayActivity,
  getAverageSteps,
  getTotalDistance,
  getTotalCalories,
  getGoalStreak,
  getDaysMetGoal,
  getActivitySummary,
  compareToPreviousPeriod,
}
