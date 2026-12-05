import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Activity, Eye, BarChart2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'

interface TelemetryPoint {
  day: string
  calories: number
  protein: number
}

interface TelemetryLineGraphProps {
  clientIds?: string[]
}

export const TelemetryLineGraph = ({ clientIds = [] }: TelemetryLineGraphProps) => {
  const [data, setData] = useState<TelemetryPoint[]>([])
  const [loading, setLoading] = useState(false)
  const [showCalories, setShowCalories] = useState(true)
  const [showProtein, setShowProtein] = useState(true)

  const clientIdsKey = clientIds.join(',')

  useEffect(() => {
    async function fetchTelemetry() {
      if (!clientIds || clientIds.length === 0) {
        setData([])
        return
      }

      setLoading(true)
      try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString()
        const { data: logs, error } = await supabase
          .from('daily_logs')
          .select('calories, protein, logged_at')
          .in('user_id', clientIds)
          .gte('logged_at', sevenDaysAgo)
          .order('logged_at', { ascending: true })

        if (error || !logs || logs.length === 0) {
          setData([])
          return
        }

        const daysMap: Record<string, { calories: number; protein: number; count: number }> = {}
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

        logs.forEach((log) => {
          const date = new Date(log.logged_at)
          const dayName = dayNames[date.getDay()]
          if (!daysMap[dayName]) {
            daysMap[dayName] = { calories: 0, protein: 0, count: 0 }
          }
          daysMap[dayName].calories += log.calories || 0
          daysMap[dayName].protein += log.protein || 0
          daysMap[dayName].count += 1
        })

        const points: TelemetryPoint[] = Object.entries(daysMap).map(([day, val]) => ({
          day,
          calories: Math.round(val.calories / (val.count || 1)),
          protein: Math.round(val.protein / (val.count || 1)),
        }))

        setData(points)
      } catch (err) {
        console.error('Failed to fetch telemetry:', err)
        setData([])
      } finally {
        setLoading(false)
      }
    }

    fetchTelemetry()
  }, [clientIdsKey])

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Roster Telemetry Multi-Stream</h3>
            <p className="text-xs text-zinc-400">7-Day macro adherence and health telemetry trends</p>
          </div>
        </div>

        {/* Stream toggles */}
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setShowCalories(!showCalories)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors border ${
              showCalories
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-500 line-through'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Calories (kcal)</span>
          </button>
          <button
            onClick={() => setShowProtein(!showProtein)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition-colors border ${
              showProtein
                ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-500 line-through'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Protein (g)</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-64 w-full rounded-xl bg-zinc-950/40 border border-zinc-800/80 animate-pulse" />
      ) : data.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center h-64 rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-6 text-center">
          <BarChart2 className="h-8 w-8 text-zinc-600 mb-2" />
          <p className="text-sm font-medium text-zinc-300">No telemetry data available yet</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm">
            Live telemetry multi-streams will automatically graph here as active athletes record their daily meals and nutrition.
          </p>
        </div>
      ) : (
        <div className="mt-6 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="day" stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
              <YAxis stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '0.75rem',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              {showCalories && (
                <Line
                  type="monotone"
                  dataKey="calories"
                  name="Calories (kcal)"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                />
              )}
              {showProtein && (
                <Line
                  type="monotone"
                  dataKey="protein"
                  name="Protein (g)"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={{ fill: '#0ea5e9', r: 4 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
