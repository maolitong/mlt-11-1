import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { HealthData, Goal, GoalType, DataSourceType } from '@/types/health'
import { stubData } from '@/data/stub'
import { normalizeData, validateData } from '@/data/normalize'
import { getAdapter, detectDataSource } from '@/data/adapters'
import { getDefaultGoals, updateGoal as updateGoalUtil } from '@/insights/goals'

interface HealthStore {
  data: HealthData
  isLoading: boolean
  error: string | null

  initWithStubData: () => void
  importData: (rawData: unknown, sourceType?: DataSourceType) => boolean
  setGoal: (type: GoalType, targetValue: number) => void
  resetGoals: () => void
  clearData: () => void
}

export const useHealthStore = create<HealthStore>()(
  persist(
    (set, get) => ({
      data: stubData,
      isLoading: false,
      error: null,

      initWithStubData: () => {
        set({ data: stubData, isLoading: false, error: null })
      },

      importData: (rawData: unknown, sourceType?: DataSourceType): boolean => {
        try {
          const type = sourceType || detectDataSource(rawData)

          if (!type) {
            set({ error: '无法识别的数据格式' })
            return false
          }

          const adapter = getAdapter(type)
          if (!adapter) {
            set({ error: '不支持的数据源' })
            return false
          }

          const parsed = adapter.parse(rawData)
          const validation = validateData(parsed)

          if (!validation.valid) {
            set({ error: validation.errors.join('; ') })
            return false
          }

          const normalized = normalizeData({
            ...parsed,
            source: {
              type,
              name: adapter.name,
            },
            lastSync: new Date().toISOString(),
            goals: get().data.goals.length > 0 ? get().data.goals : getDefaultGoals(),
          })

          const currentData = get().data
          const mergedData: HealthData = {
            ...normalized,
            goals: currentData.goals.length > 0 ? currentData.goals : normalized.goals,
          }

          set({ data: mergedData, error: null })
          return true
        } catch (e) {
          set({ error: `数据导入失败: ${e instanceof Error ? e.message : String(e)}` })
          return false
        }
      },

      setGoal: (type: GoalType, targetValue: number) => {
        set((state) => ({
          data: {
            ...state.data,
            goals: updateGoalUtil(state.data.goals, type, targetValue),
          },
        }))
      },

      resetGoals: () => {
        set((state) => ({
          data: {
            ...state.data,
            goals: getDefaultGoals(),
          },
        }))
      },

      clearData: () => {
        set({
          data: {
            source: { type: 'stub', name: '示例数据' },
            lastSync: new Date().toISOString(),
            activities: [],
            heartRates: [],
            sleepRecords: [],
            bodyMeasurements: [],
            workouts: [],
            goals: getDefaultGoals(),
          },
          error: null,
        })
      },
    }),
    {
      name: 'health-dashboard-storage',
      partialize: (state) => ({ data: state.data }),
    },
  ),
)

export default useHealthStore
