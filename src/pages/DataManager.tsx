import React, { useState, useRef } from 'react'
import {
  Upload,
  Download,
  FileText,
  Database,
  RefreshCw,
  Trash2,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet,
  Apple,
  Smartphone,
} from 'lucide-react'
import { useHealthStore } from '@/store/useHealthStore'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card'
import { generateStubData } from '@/data/stub'
import {
  exportToJSON,
  exportActivitiesToCSV,
  exportHeartRateToCSV,
  exportSleepToCSV,
  exportWorkoutsToCSV,
} from '@/utils/export'
import { detectDataSource, getAdapter } from '@/data/adapters'
import { normalizeData } from '@/data/normalize'
import type { DataSourceType, ExportDataType } from '@/types/health'

type ExportFormat = 'json' | 'csv'

export function DataManager() {
  const { data, importData, initWithStubData, clearData } = useHealthStore()
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json')
  const [exportDataType, setExportDataType] = useState<ExportDataType>('all')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const sourceType = detectDataSource(text)

      if (!sourceType) {
        setImportStatus('error')
        setStatusMessage('无法识别的数据格式，请检查文件内容')
        return
      }

      const adapter = getAdapter(sourceType)
      if (!adapter) {
        setImportStatus('error')
        setStatusMessage('不支持的数据源类型')
        return
      }

      const success = importData(text, sourceType)

      if (success) {
        setImportStatus('success')
        setStatusMessage(`成功导入数据，来源：${adapter.name}`)
      } else {
        setImportStatus('error')
        setStatusMessage('数据导入失败，请检查文件格式')
      }
    } catch (error) {
      setImportStatus('error')
      setStatusMessage(`导入失败：${error instanceof Error ? error.message : '未知错误'}`)
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setTimeout(() => {
      setImportStatus('idle')
      setStatusMessage('')
    }, 5000)
  }

  const handleExport = () => {
    if (exportFormat === 'json') {
      exportToJSON(data, `health-data-${new Date().toISOString().split('T')[0]}.json`)
    } else {
      switch (exportDataType) {
        case 'activities':
          exportActivitiesToCSV(data)
          break
        case 'heartRate':
          exportHeartRateToCSV(data)
          break
        case 'sleep':
          exportSleepToCSV(data)
          break
        case 'workouts':
          exportWorkoutsToCSV(data)
          break
        default:
          exportActivitiesToCSV(data)
      }
    }
  }

  const handleLoadStubData = () => {
    initWithStubData()
    setImportStatus('success')
    setStatusMessage('已加载示例数据')
    setTimeout(() => {
      setImportStatus('idle')
      setStatusMessage('')
    }, 3000)
  }

  const handleClearData = () => {
    if (window.confirm('确定要清空所有数据吗？此操作不可撤销。')) {
      clearData()
      setImportStatus('success')
      setStatusMessage('数据已清空')
      setTimeout(() => {
        setImportStatus('idle')
        setStatusMessage('')
      }, 3000)
    }
  }

  const dataStats = [
    { label: '活动记录', value: data.activities.length, icon: <FileSpreadsheet size={18} /> },
    { label: '心率记录', value: data.heartRates.length, icon: <FileText size={18} /> },
    { label: '睡眠记录', value: data.sleepRecords.length, icon: <FileText size={18} /> },
    { label: '身体测量', value: data.bodyMeasurements.length, icon: <FileText size={18} /> },
    { label: '运动记录', value: data.workouts.length, icon: <FileSpreadsheet size={18} /> },
    { label: '目标设定', value: data.goals.length, icon: <Database size={18} /> },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">数据管理</h1>
        <p className="text-slate-400 text-sm mt-1">导入、导出和管理你的健康数据</p>
      </div>

      {importStatus !== 'idle' && (
        <div className={`p-4 rounded-xl flex items-center gap-3 ${
          importStatus === 'success'
            ? 'bg-emerald-500/10 border border-emerald-500/20'
            : 'bg-red-500/10 border border-red-500/20'
        }`}>
          {importStatus === 'success'
            ? <CheckCircle className="w-5 h-5 text-emerald-400" />
            : <AlertCircle className="w-5 h-5 text-red-400" />}
          <span className={importStatus === 'success' ? 'text-emerald-400' : 'text-red-400'}>
            {statusMessage}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {dataStats.map((stat) => (
          <div
            key={stat.label}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
          >
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              {stat.icon}
              <span className="text-xs">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>数据导入</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-slate-400 text-sm mb-3">支持导入的数据源</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <FileSpreadsheet className="w-8 h-8 text-sky-400 mx-auto mb-2" />
                    <p className="text-white text-sm">CSV</p>
                    <p className="text-slate-500 text-xs">通用格式</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <Apple className="w-8 h-8 text-white mx-auto mb-2" />
                    <p className="text-white text-sm">Apple Health</p>
                    <p className="text-slate-500 text-xs">XML 导出</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-700/30 text-center">
                    <Smartphone className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-white text-sm">Google Fit</p>
                    <p className="text-slate-500 text-xs">JSON 导出</p>
                  </div>
                </div>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xml,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Upload size={18} />
                  选择文件导入
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-2 bg-slate-800/50 text-slate-500 text-xs">或</span>
                </div>
              </div>

              <button
                onClick={handleLoadStubData}
                className="w-full py-3 px-4 rounded-xl bg-slate-700/50 hover:bg-slate-700 text-white font-medium transition-colors flex items-center justify-center gap-2 border border-slate-600/50"
              >
                <RefreshCw size={18} />
                加载示例数据
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>数据导出</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-slate-400 text-sm mb-2 block">导出格式</label>
                <div className="flex gap-2">
                  {(['json', 'csv'] as ExportFormat[]).map((format) => (
                    <button
                      key={format}
                      onClick={() => setExportFormat(format)}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        exportFormat === format
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-700/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      {format.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {exportFormat === 'csv' && (
                <div>
                  <label className="text-slate-400 text-sm mb-2 block">导出数据类型</label>
                  <select
                    value={exportDataType}
                    onChange={(e) => setExportDataType(e.target.value as ExportDataType)}
                    className="w-full py-2 px-3 rounded-lg bg-slate-700/50 text-white border border-slate-600/50 text-sm"
                  >
                    <option value="activities">活动数据</option>
                    <option value="heartRate">心率数据</option>
                    <option value="sleep">睡眠数据</option>
                    <option value="workouts">运动数据</option>
                  </select>
                </div>
              )}

              <button
                onClick={handleExport}
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Download size={18} />
                导出数据
              </button>

              <div className="p-3 rounded-xl bg-slate-700/30">
                <p className="text-slate-400 text-xs">
                  <span className="text-white font-medium">提示：</span>
                  数据存储在你的浏览器本地，不会上传到任何服务器。定期导出数据以防止丢失。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>统一数据模型</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-slate-400 text-sm">
              本应用使用统一的数据 Schema 来整合来自不同来源的健康数据。
              每个数据源通过适配器模式将原始数据映射到统一模型。
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { name: 'DailyActivity', desc: '每日活动数据（步数、距离、消耗等）' },
                { name: 'HeartRateRecord', desc: '心率记录（静息、平均、区间等）' },
                { name: 'SleepRecord', desc: '睡眠记录（各阶段时长、评分等）' },
                { name: 'BodyMeasurement', desc: '身体测量（体重、BMI、体脂等）' },
                { name: 'Workout', desc: '运动记录（类型、配速、心率曲线等）' },
                { name: 'Goal', desc: '健康目标（目标值、周期、单位等）' },
              ].map((item) => (
                <div key={item.name} className="p-3 rounded-xl bg-slate-700/30">
                  <p className="text-sky-400 font-mono text-sm font-medium">{item.name}</p>
                  <p className="text-slate-500 text-xs mt-1">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/30">
              <p className="text-white font-medium mb-2">扩展方式</p>
              <ul className="text-slate-400 text-sm space-y-1 list-disc list-inside">
                <li>新增数据源：在 <code className="text-sky-400">src/data/adapters/</code> 下创建新适配器，实现 <code className="text-sky-400">DataAdapter</code> 接口</li>
                <li>新增指标：扩展 <code className="text-sky-400">src/types/health.ts</code> 中的类型，并在对应 metrics 文件中添加计算逻辑</li>
                <li>适配器需实现 <code className="text-sky-400">parse</code> 和 <code className="text-sky-400">validate</code> 两个方法</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>危险操作</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <div className="flex items-center gap-3">
              <Trash2 className="w-6 h-6 text-red-400" />
              <div>
                <p className="text-red-400 font-medium">清空所有数据</p>
                <p className="text-red-400/70 text-sm">此操作将删除所有已导入的数据，不可恢复</p>
              </div>
            </div>
            <button
              onClick={handleClearData}
              className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium transition-colors"
            >
              清空数据
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DataManager
