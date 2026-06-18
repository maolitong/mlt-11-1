import type { Workout, WorkoutType } from '@/types/health'
import { format, startOfMonth } from 'date-fns'

export function getWorkoutsByType(workouts: Workout[], type?: WorkoutType): Workout[] {
  if (!type) return workouts
  return workouts.filter((w) => w.type === type)
}

export function getWorkoutTypes(workouts: Workout[]): WorkoutType[] {
  const types = new Set(workouts.map((w) => w.type))
  return Array.from(types)
}

export function getWorkoutCountByType(workouts: Workout[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const workout of workouts) {
    counts[workout.type] = (counts[workout.type] || 0) + 1
  }
  return counts
}

export function getTotalDistanceByWorkouts(workouts: Workout[]): number {
  return workouts.reduce((acc, w) => acc + (w.distance || 0), 0)
}

export function getTotalDurationByWorkouts(workouts: Workout[]): number {
  return workouts.reduce((acc, w) => acc + w.duration, 0)
}

export function getTotalCaloriesByWorkouts(workouts: Workout[]): number {
  return workouts.reduce((acc, w) => acc + w.calories, 0)
}

export function getMonthlyMileage(workouts: Workout[], year: number, month: number): number {
  const monthStart = startOfMonth(new Date(year, month - 1))
  const monthEnd = new Date(year, month, 0)

  const monthWorkouts = workouts.filter((w) => {
    const date = new Date(w.startTime)
    return date >= monthStart && date <= monthEnd
  })

  return getTotalDistanceByWorkouts(monthWorkouts)
}

export function getAvgPace(workouts: Workout[], type?: WorkoutType): number | null {
  const filtered = type ? workouts.filter((w) => w.type === type && w.avgPace) : workouts.filter((w) => w.avgPace)
  if (filtered.length === 0) return null

  const sum = filtered.reduce((acc, w) => acc + (w.avgPace || 0), 0)
  return +(sum / filtered.length).toFixed(2)
}

export function getAvgHeartRate(workouts: Workout[], type?: WorkoutType): number | null {
  const filtered = type ? workouts.filter((w) => w.type === type && w.avgHR) : workouts.filter((w) => w.avgHR)
  if (filtered.length === 0) return null

  const sum = filtered.reduce((acc, w) => acc + (w.avgHR || 0), 0)
  return Math.round(sum / filtered.length)
}

export function getRecentWorkouts(workouts: Workout[], count: number = 10): Workout[] {
  return [...workouts].sort((a, b) =>
    new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
  ).slice(0, count)
}

export function getWorkoutsByMonth(workouts: Workout[]): Record<string, Workout[]> {
  const groups: Record<string, Workout[]> = {}

  for (const workout of workouts) {
    const monthKey = format(new Date(workout.startTime), 'yyyy-MM')
    if (!groups[monthKey]) {
      groups[monthKey] = []
    }
    groups[monthKey].push(workout)
  }

  return groups
}

export function getWorkoutSummary(workouts: Workout[], days: number = 30) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)

  const recentWorkouts = workouts.filter((w) => new Date(w.startTime) >= cutoff)

  return {
    count: recentWorkouts.length,
    totalDistance: getTotalDistanceByWorkouts(recentWorkouts),
    totalDuration: getTotalDurationByWorkouts(recentWorkouts),
    totalCalories: getTotalCaloriesByWorkouts(recentWorkouts),
    avgDuration: recentWorkouts.length > 0
      ? Math.round(getTotalDurationByWorkouts(recentWorkouts) / recentWorkouts.length)
      : 0,
    byType: getWorkoutCountByType(recentWorkouts),
  }
}

export function getWorkoutTypeLabel(type: WorkoutType): string {
  const labels: Record<WorkoutType, string> = {
    running: '跑步',
    walking: '健走',
    cycling: '骑行',
    swimming: '游泳',
    yoga: '瑜伽',
    strength: '力量训练',
    hiit: 'HIIT',
    other: '其他',
  }
  return labels[type] || type
}

export default {
  getWorkoutsByType,
  getWorkoutTypes,
  getWorkoutCountByType,
  getTotalDistanceByWorkouts,
  getTotalDurationByWorkouts,
  getTotalCaloriesByWorkouts,
  getMonthlyMileage,
  getAvgPace,
  getAvgHeartRate,
  getRecentWorkouts,
  getWorkoutsByMonth,
  getWorkoutSummary,
  getWorkoutTypeLabel,
}
