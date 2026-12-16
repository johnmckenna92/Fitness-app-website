import { useEffect, useState } from 'react'
import { Activity, Footprints, Heart, Moon, Flame } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'> & {
  share_activity_with_coach?: boolean | null
  trainer_data_sharing_consented_at?: string | null
}

interface DailyActivitySummaryRow {
  id: string
  summary_date: string
  steps_total: number
  active_calories_kcal: number
  workout_count: number
  workout_minutes: number
  workout_types: string[]
  avg_heart_rate_bpm: number | null
  max_heart_rate_bpm: number | null
  resting_heart_rate_bpm: number | null
  sleep_duration_minutes: number | null
}

export function ActivitySummaryPanel({ client }: { client: Profile }) {
  const [rows, setRows] = useState<DailyActivitySummaryRow[]>([])
  const [loading, setLoading] = useState(false)

  const hasConsent = Boolean(
    client.share_activity_with_coach && client.trainer_data_sharing_consented_at
  )

  useEffect(() => {
    if (!hasConsent || !client.id) {
      setRows([])
      return
    }
    let active = true
    setLoading(true)
    ;(supabase as any)
      .from('daily_activity_summaries')
      .select(
        'id, summary_date, steps_total, active_calories_kcal, workout_count, workout_minutes, workout_types, avg_heart_rate_bpm, max_heart_rate_bpm, resting_heart_rate_bpm, sleep_duration_minutes'
      )
      .eq('user_id', client.id)
      .order('summary_date', { ascending: false })
      .limit(14)
      .then(({ data }: { data: DailyActivitySummaryRow[] | null }) => {
        if (active && Array.isArray(data)) {
          setRows(data)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [client.id, hasConsent])

  const last7 = rows.slice(0, 7)
  const avgSteps =
    last7.length > 0
      ? Math.round(last7.reduce((s, r) => s + (r.steps_total || 0), 0) / last7.length)
      : 0
  const avgActive =
    last7.length > 0
      ? Math.round(last7.reduce((s, r) => s + (r.active_calories_kcal || 0), 0) / last7.length)
      : 0
  const totalWorkouts = last7.reduce((s, r) => s + (r.workout_count || 0), 0)
  const rhrRows = last7.filter((r) => typeof r.resting_heart_rate_bpm === 'number')
  const avgRhr =
    rhrRows.length > 0
      ? Math.round(rhrRows.reduce((s, r) => s + (r.resting_heart_rate_bpm || 0), 0) / rhrRows.length)
      : null
  const sleepRows = last7.filter((r) => typeof r.sleep_duration_minutes === 'number')
  const avgSleepHrs =
    sleepRows.length > 0
      ? (
          sleepRows.reduce((s, r) => s + (r.sleep_duration_minutes || 0), 0) /
          sleepRows.length /
          60
        ).toFixed(1)
      : null


  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Activity className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Daily Activity &amp; Recovery Summaries</h2>
            <p className="text-xs text-zinc-400">
              Opt-in daily rollups shared by the athlete (raw sensor streams stay on-device).
            </p>
          </div>
        </div>
      </div>

      {!hasConsent ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-xs text-zinc-400">
          Client has not enabled daily activity summary sharing.
        </div>
      ) : loading ? (
        <div className="h-24 rounded-xl bg-zinc-800/40 animate-pulse" />
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-xs text-zinc-400">
          Sharing is enabled, awaiting first daily summary sync from the mobile app.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <Footprints className="h-3.5 w-3.5 text-emerald-400" /> 7d Avg Steps
              </div>
              <div className="mt-1 text-lg font-bold text-white tabular-nums">{avgSteps.toLocaleString()}</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <Flame className="h-3.5 w-3.5 text-emerald-400" /> Active kcal / d
              </div>
              <div className="mt-1 text-lg font-bold text-white tabular-nums">{avgActive} kcal</div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <Heart className="h-3.5 w-3.5 text-emerald-400" /> Resting HR
              </div>
              <div className="mt-1 text-lg font-bold text-white tabular-nums">
                {avgRhr ? `${avgRhr} bpm` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <Moon className="h-3.5 w-3.5 text-emerald-400" /> Avg Sleep ({totalWorkouts} workouts)
              </div>
              <div className="mt-1 text-lg font-bold text-white tabular-nums">
                {avgSleepHrs ? `${avgSleepHrs} hrs` : '—'}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider">
                <tr>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Steps</th>
                  <th className="px-3 py-2.5">Active kcal</th>
                  <th className="px-3 py-2.5">Workouts</th>
                  <th className="px-3 py-2.5">RHR</th>
                  <th className="px-3 py-2.5">Sleep</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 text-zinc-200">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono">{r.summary_date}</td>
                    <td className="px-3 py-2 tabular-nums">{r.steps_total.toLocaleString()}</td>
                    <td className="px-3 py-2 tabular-nums">{r.active_calories_kcal} kcal</td>
                    <td className="px-3 py-2">
                      {r.workout_count > 0 ? `${r.workout_count} (${r.workout_minutes}m)` : '—'}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {r.resting_heart_rate_bpm ? `${r.resting_heart_rate_bpm} bpm` : '—'}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {r.sleep_duration_minutes ? `${(r.sleep_duration_minutes / 60).toFixed(1)}h` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
