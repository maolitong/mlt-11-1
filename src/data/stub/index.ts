import type {
  HealthData,
  DailyActivity,
  HeartRateRecord,
  SleepRecord,
  BodyMeasurement,
  Workout,
  Goal,
  HrZone,
} from '@/types/health'
import { addDays, format } from 'date-fns'

function generateDateArray(days: number): string[] {
  const dates: string[] = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    dates.push(format(addDays(today, -i), 'yyyy-MM-dd'))
  }
  return dates
}

function generateHrZones(avgHr: number): HrZone[] {
  const base = avgHr
  return [
    { name: '静息', min: 0, max: base * 0.6, duration: Math.floor(Math.random() * 300 + 400), color: '#64748B' },
    { name: '燃脂', min: base * 0.6, max: base * 0.7, duration: Math.floor(Math.random() * 60 + 30), color: '#10B981' },
    { name: '有氧', min: base * 0.7, max: base * 0.8, duration: Math.floor(Math.random() * 40 + 20), color: '#0EA5E9' },
    { name: '无氧', min: base * 0.8, max: base * 0.9, duration: Math.floor(Math.random() * 20 + 10), color: '#F97316' },
    { name: '极限', min: base * 0.9, max: base * 1.1, duration: Math.floor(Math.random() * 10 + 3), color: '#EF4444' },
  ]
}

function generateActivities(days: number): DailyActivity[] {
  const dates = generateDateArray(days)
  return dates.map((date) => {
    const baseSteps = 8000 + Math.random() * 6000
    const steps = Math.floor(baseSteps + Math.sin(dates.indexOf(date) * 0.5) * 2000)
    const distance = Math.floor(steps * 0.75)
    const calories = Math.floor(steps * 0.04 + 200)
    const activeMinutes = Math.floor(steps / 120 + Math.random() * 20)
    return {
      date,
      steps: Math.max(3000, steps),
      distance,
      calories,
      activeMinutes,
      floorsClimbed: Math.floor(Math.random() * 15 + 3),
    }
  })
}

function generateHeartRates(days: number): HeartRateRecord[] {
  const dates = generateDateArray(days)
  return dates.map((date) => {
    const restingHR = 55 + Math.floor(Math.random() * 15)
    const averageHR = restingHR + 15 + Math.floor(Math.random() * 10)
    const maxHR = 150 + Math.floor(Math.random() * 30)
    return {
      date,
      restingHR,
      averageHR,
      maxHR,
      minHR: restingHR - 2,
      zones: generateHrZones(averageHR),
      hrv: 35 + Math.floor(Math.random() * 25),
    }
  })
}

function generateSleepRecords(days: number): SleepRecord[] {
  const dates = generateDateArray(days)
  return dates.map((date) => {
    const totalMinutes = 400 + Math.floor(Math.random() * 120)
    const deepSleep = Math.floor(totalMinutes * (0.15 + Math.random() * 0.1))
    const remSleep = Math.floor(totalMinutes * (0.2 + Math.random() * 0.05))
    const lightSleep = totalMinutes - deepSleep - remSleep - Math.floor(Math.random() * 30 + 10)
    const awakeTime = totalMinutes - deepSleep - remSleep - lightSleep

    const bedHour = 22 + Math.floor(Math.random() * 2)
    const bedMinute = Math.floor(Math.random() * 60)
    const wakeHour = 6 + Math.floor(Math.random() * 2)
    const wakeMinute = Math.floor(Math.random() * 60)

    const score = Math.min(100, Math.floor(65 + Math.random() * 30 + (deepSleep / totalMinutes) * 20))

    return {
      date,
      totalDuration: totalMinutes,
      deepSleep,
      lightSleep,
      remSleep,
      awakeTime: Math.max(5, awakeTime),
      bedtime: `${date} ${bedHour.toString().padStart(2, '0')}:${bedMinute.toString().padStart(2, '0')}:00`,
      wakeTime: `${date} ${wakeHour.toString().padStart(2, '0')}:${wakeMinute.toString().padStart(2, '0')}:00`,
      score,
    }
  })
}

function generateBodyMeasurements(days: number): BodyMeasurement[] {
  const dates = generateDateArray(days)
  let weight = 70 + Math.random() * 5
  const height = 175

  return dates
    .filter((_, i) => i % 3 === 0 || i === dates.length - 1)
    .map((date) => {
      weight += (Math.random() - 0.5) * 0.3
      const bmi = +(weight / ((height / 100) ** 2)).toFixed(1)
      const bodyFat = 18 + Math.random() * 4
      return {
        date,
        weight: +weight.toFixed(1),
        height,
        bmi,
        bodyFat: +bodyFat.toFixed(1),
        muscleMass: +(weight * 0.38).toFixed(1),
      }
    })
}

function generateWorkouts(days: number): Workout[] {
  const dates = generateDateArray(days)
  const workouts: Workout[] = []
  const workoutTypes: Workout['type'][] = ['running', 'cycling', 'walking', 'yoga', 'strength', 'hiit']

  for (let i = 0; i < days; i++) {
    if (Math.random() > 0.55) {
      const type = workoutTypes[Math.floor(Math.random() * workoutTypes.length)]
      const hour = 6 + Math.floor(Math.random() * 14)
      const minute = Math.floor(Math.random() * 60)
      const startTime = `${dates[i]} ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`

      let duration = 30
      let distance: number | undefined
      let calories = 200
      let avgHR = 130
      let maxHR = 165
      let avgPace: number | undefined

      switch (type) {
        case 'running':
          duration = 30 + Math.floor(Math.random() * 45)
          distance = (duration / 60) * (8 + Math.random() * 4) * 1000
          calories = Math.floor(duration * 10 + Math.random() * 100)
          avgHR = 140 + Math.floor(Math.random() * 20)
          maxHR = 170 + Math.floor(Math.random() * 20)
          avgPace = duration / (distance / 1000)
          break
        case 'cycling':
          duration = 45 + Math.floor(Math.random() * 60)
          distance = (duration / 60) * (20 + Math.random() * 10) * 1000
          calories = Math.floor(duration * 8 + Math.random() * 150)
          avgHR = 130 + Math.floor(Math.random() * 20)
          maxHR = 165 + Math.floor(Math.random() * 15)
          break
        case 'walking':
          duration = 40 + Math.floor(Math.random() * 50)
          distance = (duration / 60) * 5 * 1000
          calories = Math.floor(duration * 5 + Math.random() * 50)
          avgHR = 100 + Math.floor(Math.random() * 15)
          maxHR = 130 + Math.floor(Math.random() * 10)
          break
        case 'yoga':
          duration = 45 + Math.floor(Math.random() * 30)
          calories = Math.floor(duration * 4 + Math.random() * 40)
          avgHR = 90 + Math.floor(Math.random() * 15)
          maxHR = 120 + Math.floor(Math.random() * 10)
          break
        case 'strength':
          duration = 40 + Math.floor(Math.random() * 35)
          calories = Math.floor(duration * 7 + Math.random() * 80)
          avgHR = 115 + Math.floor(Math.random() * 20)
          maxHR = 150 + Math.floor(Math.random() * 15)
          break
        case 'hiit':
          duration = 20 + Math.floor(Math.random() * 20)
          calories = Math.floor(duration * 12 + Math.random() * 100)
          avgHR = 150 + Math.floor(Math.random() * 15)
          maxHR = 180 + Math.floor(Math.random() * 10)
          break
      }

      const endDate = new Date(startTime)
      endDate.setMinutes(endDate.getMinutes() + duration)

      workouts.push({
        id: `workout-${i}-${Date.now()}`,
        type,
        name: type === 'running' ? '户外跑步' : type === 'cycling' ? '骑行' : type === 'walking' ? '健走' : type === 'yoga' ? '瑜伽' : type === 'strength' ? '力量训练' : 'HIIT',
        startTime,
        endTime: endDate.toISOString(),
        duration,
        distance: distance ? Math.floor(distance) : undefined,
        calories,
        avgHR: Math.floor(avgHR),
        maxHR: Math.floor(maxHR),
        avgPace: avgPace ? +avgPace.toFixed(2) : undefined,
        elevationGain: Math.floor(Math.random() * 30),
      })
    }
  }

  return workouts.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
}

function generateGoals(): Goal[] {
  return [
    { type: 'steps', targetValue: 10000, period: 'day', unit: '步' },
    { type: 'distance', targetValue: 7000, period: 'day', unit: '米' },
    { type: 'calories', targetValue: 500, period: 'day', unit: '千卡' },
    { type: 'activeMinutes', targetValue: 60, period: 'day', unit: '分钟' },
    { type: 'sleep', targetValue: 480, period: 'day', unit: '分钟' },
    { type: 'weight', targetValue: 68, period: 'month', unit: 'kg' },
    { type: 'workouts', targetValue: 12, period: 'month', unit: '次' },
  ]
}

export function generateStubData(days: number = 30): HealthData {
  return {
    source: {
      type: 'stub',
      name: '示例数据',
    },
    lastSync: new Date().toISOString(),
    activities: generateActivities(days),
    heartRates: generateHeartRates(days),
    sleepRecords: generateSleepRecords(days),
    bodyMeasurements: generateBodyMeasurements(days),
    workouts: generateWorkouts(days),
    goals: generateGoals(),
  }
}

export const stubData = generateStubData(30)
