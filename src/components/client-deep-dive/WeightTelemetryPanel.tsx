import { useState, useEffect, useMemo } from 'react'
import { Scale, Lock, ShieldCheck, Check, AlertCircle, Calendar } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>
type WeightLog = Tables<'weight_logs'>

interface WeightTelemetryPanelProps {
  client: Profile
  onClientUpdated: (updated: Profile) => void
}

const WEIGH_IN_DAYS: Array<{ value: number; label: string }> = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
]

const formatDayLabels = (days: number[] | null | undefined): string => {
  if (!Array.isArray(days) || days.length === 0) return 'None'
  const order = [1, 2, 3, 4, 5, 6, 0]
  return [...days]
    .sort((a, b) => order.indexOf(a) - order.indexOf(b))
    .map((d) => WEIGH_IN_DAYS.find((w) => w.value === d)?.label)
    .filter(Boolean)
    .join(', ')
}

export const WeightTelemetryPanel = ({
  client,
  onClientUpdated,
}: WeightTelemetryPanelProps) => {
  const isDeactivated = client.client_state === 'deactivated'
  const hasConsent = Boolean(client.trainer_data_sharing_consented_at)

  const [schedule, setSchedule] = useState<number[]>(
    Array.isArray(client.trainer_weigh_in_schedule) && client.trainer_weigh_in_schedule.length > 0
      ? client.trainer_weigh_in_schedule
      : [0]
  )
  const [weighInTime, setWeighInTime] = useState<string>(
    client.weigh_in_time || '08:00'
  )
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [scheduleMsg, setScheduleMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([])
  const [loadingLogs, setLoadingLogs] = useState(false)

  useEffect(() => {
    setSchedule(
      Array.isArray(client.trainer_weigh_in_schedule) && client.trainer_weigh_in_schedule.length > 0
        ? client.trainer_weigh_in_schedule
        : [0]
    )
    setWeighInTime(client.weigh_in_time || '08:00')
  }, [client.id, client.trainer_weigh_in_schedule, client.weigh_in_time])

  useEffect(() => {
    if (!hasConsent || !client.id) {
      setWeightLogs([])
      setLoadingLogs(false)
      return
    }

    let cancelled = false
    async function loadWeightLogs() {
      setLoadingLogs(true)
      try {
        const { data, error } = await supabase
          .from('weight_logs')
          .select('id, user_id, weight_kg, logged_at')
          .eq('user_id', client.id)
          .order('logged_at', { ascending: true })
          .limit(90)

        if (error) {
          console.error('Error fetching consented weight logs:', error.message)
          if (!cancelled) setWeightLogs([])
          return
        }
        if (!cancelled) setWeightLogs(data || [])
      } catch (err) {
        console.error('Weight logs fetch error:', err)
        if (!cancelled) setWeightLogs([])
      } finally {
        if (!cancelled) setLoadingLogs(false)
      }
    }

    loadWeightLogs()
    return () => {
      cancelled = true
    }
  }, [client.id, hasConsent])

  const toggleDay = (dayValue: number) => {
    if (isDeactivated) return
    setSchedule((prev) =>
      prev.includes(dayValue)
        ? prev.filter((d) => d !== dayValue)
        : [...prev, dayValue]
    )
  }

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDeactivated) return
    setSavingSchedule(true)
    setScheduleMsg(null)
    try {
      const primaryDay = schedule.length > 0 ? schedule[0] : null
      const { data, error } = await supabase
        .from('profiles')
        .update({
          trainer_weigh_in_schedule: schedule,
          weigh_in_day: primaryDay,
          weigh_in_time: weighInTime || '08:00',
          updated_at: new Date().toISOString(),
        })
        .eq('id', client.id)
        .select()
        .single()

      if (error) throw error
      onClientUpdated(data as Profile)
      setScheduleMsg({ type: 'success', text: 'Weigh-in schedule saved.' })
      setTimeout(() => setScheduleMsg(null), 3000)
    } catch (err: unknown) {
      console.error('Weigh-in schedule update error:', err)
      setScheduleMsg({
        type: 'error',
        text: `Failed to save: ${(err as Error).message || 'Unable to update schedule.'}`,
      })
    } finally {
      setSavingSchedule(false)
    }
  }

  const chartData = useMemo(
    () =>
      weightLogs.map((log) => ({
        dateLabel: new Date(log.logged_at).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
        }),
        weightKg: Number(Number(log.weight_kg).toFixed(1)),
      })),
    [weightLogs]
  )

  const latestWeight = weightLogs.length > 0 ? Number(weightLogs[weightLogs.length - 1].weight_kg) : null
  const firstWeight = weightLogs.length > 0 ? Number(weightLogs[0].weight_kg) : null
  const deltaKg =
    latestWeight !== null && firstWeight !== null && weightLogs.length > 1
      ? Number((latestWeight - firstWeight).toFixed(1))
      : null

  const clientPersonalScheduleDiffers =
    Array.isArray(client.weigh_in_schedule) &&
    client.weigh_in_schedule.length > 0 &&
    JSON.stringify([...client.weigh_in_schedule].sort()) !== JSON.stringify([...schedule].sort())

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Scale className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Weigh-In Schedule &amp; Consented Weight Trend</h3>
            <p className="text-xs text-zinc-400">
              Prescribe weekly check-in days and review body weight trends with client consent
            </p>
          </div>
        </div>
        {scheduleMsg && (
          <div
            className={`flex items-center gap-1.5 text-xs ${
              scheduleMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {scheduleMsg.type === 'success' ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{scheduleMsg.text}</span>
          </div>
        )}
      </div>

      {/* Part 1: Trainer Weigh-In Schedule */}
      <form onSubmit={handleSaveSchedule} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-semibold text-white">Coach Weigh-In Schedule</span>
              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 border border-zinc-700">
                {schedule.length} {schedule.length === 1 ? 'day' : 'days'}/week
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Select the days ({formatDayLabels(schedule)}) this athlete is prompted to log a weigh-in.
            </p>
          </div>

          <button
            type="submit"
            disabled={savingSchedule || isDeactivated}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 transition"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{savingSchedule ? 'Saving...' : 'Save Schedule'}</span>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {WEIGH_IN_DAYS.map((day) => {
            const selected = schedule.includes(day.value)
            return (
              <button
                key={day.value}
                type="button"
                disabled={isDeactivated}
                onClick={() => toggleDay(day.value)}
                className={`py-2 px-1 rounded-xl border text-xs font-semibold transition-all disabled:opacity-50 ${
                  selected
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {day.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            <span>Reminder Time</span>
            <input
              type="time"
              value={weighInTime}
              disabled={isDeactivated}
              onChange={(e) => setWeighInTime(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
            />
          </label>
          {clientPersonalScheduleDiffers && (
            <p className="text-[11px] text-zinc-500">
              Athlete personal preference: {formatDayLabels(client.weigh_in_schedule)}
            </p>
          )}
        </div>
      </form>

      {/* Part 2: GDPR-Consented Weight History */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className={`h-4 w-4 ${hasConsent ? 'text-emerald-400' : 'text-zinc-500'}`} />
            <span className="text-sm font-semibold text-white">Weight Trend Summary</span>
          </div>
          {hasConsent ? (
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              Consented{' '}
              {new Date(client.trainer_data_sharing_consented_at as string).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          ) : (
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-400 border border-zinc-700">
              Consent Pending
            </span>
          )}
        </div>

        {!hasConsent ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center">
            <Lock className="mx-auto h-7 w-7 text-zinc-500 mb-2.5" />
            <p className="text-sm font-semibold text-zinc-200">Awaiting client data-sharing consent</p>
            <p className="mt-1 text-xs text-zinc-400 max-w-md mx-auto">
              Weight history remains private until {client.full_name || 'the athlete'} grants explicit data-sharing consent in the mobile app.
            </p>
          </div>
        ) : loadingLogs ? (
          <div className="h-52 rounded-xl border border-zinc-800 bg-zinc-900/40 animate-pulse" />
        ) : weightLogs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center">
            <Scale className="mx-auto h-7 w-7 text-zinc-600 mb-2" />
            <p className="text-sm font-medium text-zinc-300">No weight entries logged yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Once {client.full_name || 'the athlete'} logs a weigh-in, their trend will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
                <span className="text-zinc-400">Latest Weight</span>
                <div className="mt-1 font-mono text-lg font-bold text-white">
                  {latestWeight !== null ? `${latestWeight.toFixed(1)} kg` : '—'}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
                <span className="text-zinc-400">Period Change</span>
                <div
                  className={`mt-1 font-mono text-lg font-bold ${
                    deltaKg === null
                      ? 'text-zinc-400'
                      : deltaKg < 0
                      ? 'text-emerald-400'
                      : deltaKg > 0
                      ? 'text-amber-400'
                      : 'text-zinc-200'
                  }`}
                >
                  {deltaKg !== null ? `${deltaKg > 0 ? '+' : ''}${deltaKg.toFixed(1)} kg` : '—'}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
                <span className="text-zinc-400">Logged Entries</span>
                <div className="mt-1 font-mono text-lg font-bold text-white">{weightLogs.length}</div>
              </div>
            </div>

            <div className="h-56 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="dateLabel" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} domain={['auto', 'auto']} unit=" kg" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#09090b',
                      borderColor: '#27272a',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#f4f4f5',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    name="Weight (kg)"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#10b981' }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
