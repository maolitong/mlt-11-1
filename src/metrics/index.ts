export * from './activity'
export * from './heartRate'
export * from './sleep'
export * from './body'
export * from './workout'

import * as activityMetrics from './activity'
import * as heartRateMetrics from './heartRate'
import * as sleepMetrics from './sleep'
import * as bodyMetrics from './body'
import * as workoutMetrics from './workout'

export const metrics = {
  activity: activityMetrics,
  heartRate: heartRateMetrics,
  sleep: sleepMetrics,
  body: bodyMetrics,
  workout: workoutMetrics,
}

export default metrics
