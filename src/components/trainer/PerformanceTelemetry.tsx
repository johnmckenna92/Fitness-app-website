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
        <div className="p-6 rounded-xl bg-surface border border-hairline space-y-4">
          <Skeleton className="h-5 w-48 rounded" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="p-6 rounded-xl bg-surface border border-hairline space-y-4">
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
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent-text" />
            <span>Performance Telemetry (Last 14 Days)</span>
          </h2>
          <p className="text-xs text-ink-secondary">
            Consistency variance trends and daily protein consistency from client logs.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <div className="px-3 py-1.5 rounded-lg bg-surface border border-hairline text-ink-secondary">
            14D Avg: <span className="text-accent-text font-bold">{avgCal} kcal</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-surface border border-hairline text-ink-secondary">
            Consistency: <span className="text-accent-text font-bold">{adherenceRate}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macro Variance Trend */}
        <div className="p-6 rounded-xl bg-surface border border-hairline flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Macro Variance Trend</h3>
              <p className="text-xs tabular-nums text-ink-secondary">Daily intake vs target ({targetCalories} kcal)</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold tabular-nums bg-accent-soft text-accent-text border border-accent-border">
              Target: {targetCalories} kcal
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetryData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="rgb(var(--border-hairline))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="displayDate" stroke="rgb(var(--text-ink-muted))" tick={{ fill: 'rgb(var(--text-ink-secondary))', fontSize: 11 }} tickLine={false} />
                <YAxis stroke="rgb(var(--text-ink-muted))" tick={{ fill: 'rgb(var(--text-ink-secondary))', fontSize: 11 }} tickLine={false} domain={[0, 'auto']} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload as DayTelemetry
                      const isConsistent = Math.abs(d.calVariance) <= varianceThreshold
                      return (
                        <div className="p-3 bg-surface border border-hairline rounded-xl text-xs space-y-1">
                          <p className="font-semibold text-ink border-b border-hairline pb-1">{label}</p>
                          <div className="flex justify-between gap-4 text-accent-text font-medium">
                            <span>Calories:</span>
                            <span className="font-mono tabular-nums">{d.calories} kcal</span>
                          </div>
                          <div className="flex justify-between gap-4 text-ink-secondary">
                            <span>Target:</span>
                            <span className="font-mono tabular-nums">{d.targetCalories} kcal</span>
                          </div>
                          <div className="flex justify-between gap-4 pt-1 border-t border-hairline">
                            <span className="text-ink-secondary">Variance:</span>
                            <span className={`font-mono tabular-nums font-bold ${isConsistent ? 'text-accent-text' : 'text-amber-500'}`}>
                              {d.calVariance > 0 ? `+${d.calVariance}%` : `${d.calVariance}%`}
                            </span>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <ReferenceLine y={targetCalories} stroke="rgb(var(--accent-primary))" strokeDasharray="4 4" strokeWidth={1.5} />
                <Line
                  type="monotone"
                  dataKey="calories"
                  name="Calories"
                  stroke="rgb(var(--accent-primary))"
                  strokeWidth={2.5}
                  dot={{ fill: 'rgb(var(--accent-primary))', r: 3 }}
                  activeDot={{ r: 5, fill: 'rgb(var(--accent-primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-hairline flex justify-between text-[11px] text-ink-secondary">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Intake
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-b-2 border-dashed border-accent" /> Prescribed Target
            </span>
          </div>
        </div>

        {/* Protein Consistency */}
        <div className="p-6 rounded-xl bg-surface border border-hairline flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Protein Consistency</h3>
              <p className="text-xs tabular-nums text-ink-secondary">Daily intake vs target ({targetProtein}g)</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold tabular-nums bg-sky-500/10 text-sky-500 border border-sky-500/20">
              Target: {targetProtein}g
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={telemetryData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="rgb(var(--border-hairline))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="displayDate" stroke="rgb(var(--text-ink-muted))" tick={{ fill: 'rgb(var(--text-ink-secondary))', fontSize: 11 }} tickLine={false} />
                <YAxis stroke="rgb(var(--text-ink-muted))" tick={{ fill: 'rgb(var(--text-ink-secondary))', fontSize: 11 }} tickLine={false} domain={[0, 'auto']} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload as DayTelemetry
                      const pct = targetProtein > 0 ? Math.round((d.protein / targetProtein) * 100) : 0
                      return (
                        <div className="p-3 bg-surface border border-hairline rounded-xl text-xs space-y-1">
                          <p className="font-semibold text-ink border-b border-hairline pb-1">{label}</p>
                          <div className="flex justify-between gap-4 text-accent-text font-medium">
                            <span>Protein:</span>
                            <span className="font-mono tabular-nums">{d.protein}g</span>
                          </div>
                          <div className="flex justify-between gap-4 text-ink-secondary">
                            <span>Target:</span>
                            <span className="font-mono tabular-nums">{d.targetProtein}g</span>
                          </div>
                          <div className="flex justify-between gap-4 text-sky-500 pt-1 border-t border-hairline font-medium">
                            <span>Fulfillment:</span>
                            <span className="font-mono tabular-nums">{pct}%</span>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <ReferenceLine y={targetProtein} stroke="#0ea5e9" strokeDasharray="4 4" strokeWidth={1.5} />
                <Bar dataKey="protein" fill="rgb(var(--accent-primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-3 border-t border-hairline flex justify-between text-[11px] text-ink-secondary">
            <span className="flex items-center gap-1.5 tabular-nums">
              <span className="w-2.5 h-2.5 rounded bg-accent" /> Recorded (Avg: {avgProt}g)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-b-2 border-dashed border-sky-500" /> Protein Target
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
