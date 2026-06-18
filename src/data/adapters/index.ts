import type { DataAdapter, DataSourceType } from '@/types/health'
import { csvAdapter } from './csvAdapter'
import { appleHealthAdapter } from './appleHealthAdapter'
import { googleFitAdapter } from './googleFitAdapter'

const adapters: Record<DataSourceType, DataAdapter> = {
  csv: csvAdapter,
  'apple-health': appleHealthAdapter,
  'google-fit': googleFitAdapter,
  stub: {
    type: 'stub',
    name: '示例数据',
    parse: () => ({}),
    validate: () => true,
  },
}

export function getAdapter(type: DataSourceType): DataAdapter | undefined {
  return adapters[type]
}

export function getAllAdapters(): DataAdapter[] {
  return Object.values(adapters)
}

export function detectDataSource(rawData: unknown): DataSourceType | null {
  for (const [type, adapter] of Object.entries(adapters) as [DataSourceType, DataAdapter][]) {
    if (type === 'stub') continue
    try {
      if (adapter.validate(rawData)) {
        return type
      }
    } catch {
      continue
    }
  }
  return null
}

export { csvAdapter, appleHealthAdapter, googleFitAdapter }
export default adapters
