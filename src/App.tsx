import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Dashboard from '@/pages/Dashboard'
import Activity from '@/pages/Activity'
import HeartRate from '@/pages/HeartRate'
import Sleep from '@/pages/Sleep'
import Body from '@/pages/Body'
import Workouts from '@/pages/Workouts'
import Insights from '@/pages/Insights'
import DataManager from '@/pages/DataManager'

function AppContent() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl" />
      </div>

      <Navbar />

      <main className="ml-64 min-h-screen p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/heart-rate" element={<HeartRate />} />
            <Route path="/sleep" element={<Sleep />} />
            <Route path="/body" element={<Body />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/data" element={<DataManager />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}
