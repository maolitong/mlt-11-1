import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Activity,
  Heart,
  Moon,
  Scale,
  Dumbbell,
  Lightbulb,
  Database,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: '总览', icon: LayoutDashboard },
  { to: '/activity', label: '活动', icon: Activity },
  { to: '/heart-rate', label: '心率', icon: Heart },
  { to: '/sleep', label: '睡眠', icon: Moon },
  { to: '/body', label: '身体', icon: Scale },
  { to: '/workouts', label: '训练', icon: Dumbbell },
  { to: '/insights', label: '洞察', icon: Lightbulb },
  { to: '/data', label: '数据', icon: Database },
]

export function Navbar() {
  const location = useLocation()

  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 z-50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">健康看板</h1>
            <p className="text-xs text-slate-500">Health Dashboard</p>
          </div>
        </div>

        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.to

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                  isActive
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50',
                )}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            )
          })}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="p-4 rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-2">数据来源</p>
          <p className="text-sm text-white font-medium">示例数据</p>
          <p className="text-xs text-slate-500 mt-1">30天健康记录</p>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
