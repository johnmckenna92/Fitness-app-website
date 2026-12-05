import React from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { Skeleton } from '../ui/Skeleton'

export interface DayTelemetry {
  dateStr: string
  displayDate: string
  calories: number
  targetCalories: number
  protein: number
  targetProtein: number
  carbs: number
  fats: number
  calVariance: number
  hasLogs: boolean
}

interface PerformanceTelemetryProps {
  telemetryData: DayTelemetry[]
  loading: boolean
  targetCalories: number
  targetProtein: number
  varianceThreshold: number
}

export const PerformanceTelemetry: React.FC<PerformanceTelemetryProps> = ({
  telemetryData,
  loading,
  targetCalories,
  targetProtein,
  varianceThreshold,
}) => {
  const activeDays = telemetryData.filter((d) => d.hasLogs)
  const avgCal =
    activeDays.length > 0
      ? Math.round(activeDays.reduce((acc, d) => acc + d.calories, 0) / activeDays.length)
      : 0
  const avgProt =
    activeDays.length > 0
      ? Math.round(activeDays.reduce((acc, d) => acc + d.protein, 0) / activeDays.length)
      : 0
  const adherentDays = activeDays.filter((d) => Math.abs(d.calVariance) <= varianceThreshold).length
  const adherenceRate = activeDays.length > 0 ? Math.round((adherentDays / activeDays.length) * 100) : 0

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none space-y-4">
          <Skeleton className="h-5 w-48 rounded" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none space-y-4">
          <Skeleton className="h-5 w-48 rounded" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            <span>Performance Telemetry (Last 14 Days)</span>
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Adherence variance trends and daily protein consistency from client logs.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-sm dark:shadow-none">
            14D Avg: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{avgCal} kcal</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-sm dark:shadow-none">
            Adherence: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{adherenceRate}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macro Variance Trend */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Macro Variance Trend</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Daily intake vs target ({targetCalories} kcal)</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Target: {targetCalories} kcal
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetryData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="displayDate" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} domain={[0, 'auto']} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload as DayTelemetry
                      const isAdherent = Math.abs(d.calVariance) <= varianceThreshold
                      return (
                        <div className="p-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl text-xs space-y-1">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-800 pb-1">{label}</p>
                          <div className="flex justify-between gap-4 text-emerald-600 dark:text-emerald-400 font-medium">
                            <span>Calories:</span>
                            <span className="font-mono">{d.calories} kcal</span>
                          </div>
                          <div className="flex justify-between gap-4 text-zinc-600 dark:text-zinc-400">
                            <span>Target:</span>
                            <span className="font-mono">{d.targetCalories} kcal</span>
                          </div>
                          <div className="flex justify-between gap-4 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                            <span className="text-zinc-600 dark:text-zinc-400">Variance:</span>
                            <span className={`font-mono font-bold ${isAdherent ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500 dark:text-amber-400'}`}>
                              {d.calVariance > 0 ? `+${d.calVariance}%` : `${d.calVariance}%`}
                            </span>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <ReferenceLine y={targetCalories} stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.5} />
                <Line
                  type="monotone"
                  dataKey="calories"
                  name="Calories"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={{ fill: '#10b981', r: 3 }}
                  activeDot={{ r: 5, fill: '#34d399' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Intake
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-b-2 border-dashed border-emerald-500" /> Prescribed Target
            </span>
          </div>
        </div>

        {/* Protein Consistency */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Protein Consistency</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Daily intake vs target ({targetProtein}g)</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              Target: {targetProtein}g
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={telemetryData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="displayDate" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} domain={[0, 'auto']} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload as DayTelemetry
                      const pct = targetProtein > 0 ? Math.round((d.protein / targetProtein) * 100) : 0
                      return (
                        <div className="p-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl text-xs space-y-1">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-800 pb-1">{label}</p>
                          <div className="flex justify-between gap-4 text-emerald-600 dark:text-emerald-400 font-medium">
                            <span>Protein:</span>
                            <span className="font-mono">{d.protein}g</span>
                          </div>
                          <div className="flex justify-between gap-4 text-zinc-600 dark:text-zinc-400">
                            <span>Target:</span>
                            <span className="font-mono">{d.targetProtein}g</span>
                          </div>
                          <div className="flex justify-between gap-4 text-sky-600 dark:text-sky-400 pt-1 border-t border-zinc-200 dark:border-zinc-800 font-medium">
                            <span>Fulfillment:</span>
                            <span className="font-mono">{pct}%</span>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <ReferenceLine y={targetProtein} stroke="#38bdf8" strokeDasharray="4 4" strokeWidth={1.5} />
                <Bar dataKey="protein" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Recorded (Avg: {avgProt}g)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-b-2 border-dashed border-sky-400" /> Protein Target
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
