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
    async function loadSummaries() {
      setLoading(true)
      try {
        const { data } = await supabase
          .from('daily_activity_summaries')
          .select(
            'id, summary_date, steps_total, active_calories_kcal, workout_count, workout_minutes, workout_types, avg_heart_rate_bpm, max_heart_rate_bpm, resting_heart_rate_bpm, sleep_duration_minutes'
          )
          .eq('user_id', client.id)
          .order('summary_date', { ascending: false })
          .limit(14)
        if (active && Array.isArray(data)) {
          setRows(data as DailyActivitySummaryRow[])
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadSummaries()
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
    <section className="rounded-xl border border-hairline bg-surface p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft border border-accent-border">
            <Activity className="h-5 w-5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">Daily Activity &amp; Recovery Summaries</h2>
            <p className="text-xs text-ink-secondary">
              Opt-in daily rollups shared by the athlete (raw sensor streams stay on-device).
            </p>
          </div>
        </div>
      </div>

      {!hasConsent ? (
        <div className="rounded-xl border border-hairline bg-surface-subtle p-4 text-xs text-ink-secondary">
          Client has not enabled daily activity summary sharing.
        </div>
      ) : loading ? (
        <div className="h-24 rounded-xl bg-surface-subtle border border-hairline animate-pulse" />
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-surface-subtle p-4 text-xs text-ink-secondary">
          Sharing is enabled, awaiting first daily summary sync from the mobile app.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <Footprints className="h-3.5 w-3.5 text-accent-text" /> 7d Avg Steps
              </div>
              <div className="mt-1 text-lg font-bold text-ink tabular-nums">{avgSteps.toLocaleString()}</div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <Flame className="h-3.5 w-3.5 text-accent-text" /> Active kcal / d
              </div>
              <div className="mt-1 text-lg font-bold text-ink tabular-nums">{avgActive} kcal</div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <Heart className="h-3.5 w-3.5 text-accent-text" /> Resting HR
              </div>
              <div className="mt-1 text-lg font-bold text-ink tabular-nums">
                {avgRhr ? `${avgRhr} bpm` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <Moon className="h-3.5 w-3.5 text-accent-text" /> Avg Sleep (<span className="tabular-nums">{totalWorkouts}</span> workouts)
              </div>
              <div className="mt-1 text-lg font-bold text-ink tabular-nums">
                {avgSleepHrs ? `${avgSleepHrs} hrs` : '—'}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-hairline">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle text-ink-secondary uppercase tracking-wider border-b border-hairline">
                <tr>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Steps</th>
                  <th className="px-3 py-2.5">Active kcal</th>
                  <th className="px-3 py-2.5">Workouts</th>
                  <th className="px-3 py-2.5">RHR</th>
                  <th className="px-3 py-2.5">Sleep</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono tabular-nums">{r.summary_date}</td>
                    <td className="px-3 py-2 tabular-nums">{r.steps_total.toLocaleString()}</td>
                    <td className="px-3 py-2 tabular-nums">{r.active_calories_kcal} kcal</td>
                    <td className="px-3 py-2 tabular-nums">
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
