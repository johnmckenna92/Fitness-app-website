import React, { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Award,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>
type MonthlyReviewRow = Tables<'monthly_reviews'>

interface TopMealItem {
  name: string
  count: number
  avg_calories: number
  avg_protein: number
}

interface SkippedMealItem {
  label: string
  kind: 'slot' | 'passed_recipe'
  count: number
}

interface NextMonthFocus {
  key?: string
  title?: string
  detail?: string
  metric_label?: string
}

interface SinceDayOne {
  first_month: string
  months_active: number
  total_days_logged: number
  starting_weight_kg: number | null
  latest_weight_kg: number | null
  total_weight_delta_kg: number | null
}

interface MonthlyReviewPanelProps {
  client: Profile
}

function getCurrentUkMonthStart(): string {
  const ukDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  return `${ukDate.slice(0, 7)}-01`
}

function formatUkMonthLabel(monthStartDate: string): string {
  const dt = new Date(`${monthStartDate}T12:00:00Z`)
  if (Number.isNaN(dt.getTime())) return monthStartDate
  return dt.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function getMonthEndDate(monthStartDate: string): string {
  const [y, m] = monthStartDate.split('-').map(Number)
  const lastDay = new Date(y, m, 0)
  return `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(
    lastDay.getDate()
  ).padStart(2, '0')}`
}

export const MonthlyReviewPanel: React.FC<MonthlyReviewPanelProps> = ({ client }) => {
  const isDeactivated = client.client_state === 'deactivated'
  const hasConsent = Boolean(client.trainer_data_sharing_consented_at)
  const shareActivity = Boolean(client.share_activity_with_coach)

  const [reviews, setReviews] = useState<MonthlyReviewRow[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [activitySummary, setActivitySummary] = useState<{
    avgSteps: number
    workouts: number
    workoutMinutes: number
  } | null>(null)

  useEffect(() => {
    if (isDeactivated || !hasConsent || !client.id) {
      setReviews([])
      setSelectedIndex(0)
      setLoading(false)
      return
    }

    let cancelled = false
    async function loadReviews() {
      setLoading(true)
      try {
        const currentUkMonthStart = getCurrentUkMonthStart()
        const { data, error } = await supabase
          .from('monthly_reviews')
          .select('*')
          .eq('user_id', client.id)
          .lt('month_start_date', currentUkMonthStart)
          .order('month_start_date', { ascending: false })
          .limit(12)

        if (error) {
          console.error('[MonthlyReviewPanel] Error fetching monthly reviews:', error.message)
          if (!cancelled) setReviews([])
          return
        }
        if (!cancelled) {
          setReviews(data || [])
          setSelectedIndex(0)
        }
      } catch (err) {
        console.error('[MonthlyReviewPanel] Fetch error:', err)
        if (!cancelled) setReviews([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadReviews()
    return () => {
      cancelled = true
    }
  }, [client.id, isDeactivated, hasConsent])

  const selectedReview = reviews[selectedIndex] ?? null

  useEffect(() => {
    if (!selectedReview || isDeactivated || !hasConsent || !shareActivity) {
      setActivitySummary(null)
      return
    }

    let cancelled = false
    const monthStart = selectedReview.month_start_date
    const monthEnd = getMonthEndDate(monthStart)

    async function loadActivity() {
      try {
        const { data, error } = await supabase
          .from('daily_activity_summaries')
          .select('steps_total, workout_count, workout_minutes')
          .eq('user_id', client.id)
          .gte('summary_date', monthStart)
          .lte('summary_date', monthEnd)

        if (error || cancelled) {
          if (!cancelled) setActivitySummary(null)
          return
        }

        const rows = data || []
        const stepDays = rows.filter((r) => (r.steps_total || 0) > 0)
        const totalSteps = stepDays.reduce((s, r) => s + (r.steps_total || 0), 0)
        const workouts = rows.reduce((s, r) => s + (r.workout_count || 0), 0)
        const workoutMinutes = rows.reduce((s, r) => s + (r.workout_minutes || 0), 0)

        setActivitySummary({
          avgSteps: stepDays.length > 0 ? Math.round(totalSteps / stepDays.length) : 0,
          workouts,
          workoutMinutes,
        })
      } catch {
        if (!cancelled) setActivitySummary(null)
      }
    }

    void loadActivity()
    return () => {
      cancelled = true
    }
  }, [selectedReview, client.id, isDeactivated, hasConsent, shareActivity])

  const topMeals = useMemo<TopMealItem[]>(
    () => (Array.isArray(selectedReview?.top_meals) ? (selectedReview.top_meals as unknown as TopMealItem[]) : []),
    [selectedReview]
  )
  const skippedMeals = useMemo<SkippedMealItem[]>(
    () =>
      Array.isArray(selectedReview?.skipped_meals)
        ? (selectedReview.skipped_meals as unknown as SkippedMealItem[])
        : [],
    [selectedReview]
  )
  const nextFocus = useMemo<NextMonthFocus>(
    () =>
      selectedReview?.next_month_focus && typeof selectedReview.next_month_focus === 'object'
        ? (selectedReview.next_month_focus as unknown as NextMonthFocus)
        : {},
    [selectedReview]
  )
  const sinceDayOne = useMemo<SinceDayOne | null>(
    () =>
      selectedReview?.since_day_one && typeof selectedReview.since_day_one === 'object'
        ? (selectedReview.since_day_one as unknown as SinceDayOne)
        : null,
    [selectedReview]
  )
  if (isDeactivated) {
    return (
      <section className="rounded-xl border border-hairline bg-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-ink">Monthly MacroStack Review</h2>
            <p className="text-xs text-ink-secondary mt-1">
              This client link is deactivated. Monthly statement access is disabled while unlinked.
            </p>
          </div>
          <span className="rounded-full border border-hairline bg-surface-subtle px-3 py-1 text-xs font-semibold text-ink-secondary">
            Archived
          </span>
        </div>
      </section>
    )
  }

  if (!hasConsent) {
    return (
      <section className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-hairline">
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
              <CalendarRange className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-ink">Monthly MacroStack Review</h3>
              <p className="text-xs text-ink-secondary">
                Monthly consistency statements, top meals, and next-month focus
              </p>
            </div>
          </div>
          <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[10px] font-semibold text-ink-secondary border border-hairline">
            Consent Pending
          </span>
        </div>
        <div className="rounded-xl border border-dashed border-hairline bg-surface-subtle p-8 text-center">
          <Lock className="mx-auto h-7 w-7 text-ink-muted mb-2.5" />
          <p className="text-sm font-semibold text-ink">Awaiting client data-sharing consent</p>
          <p className="mt-1 text-xs text-ink-secondary max-w-md mx-auto">
            Monthly statements remain private until {client.full_name || 'the athlete'} grants explicit data-sharing consent in the mobile app.
          </p>
        </div>
      </section>
    )
  }

  const weightDeltaLabel =
    selectedReview?.weight_delta_kg !== null && selectedReview?.weight_delta_kg !== undefined
      ? `${Number(selectedReview.weight_delta_kg) > 0 ? '+' : ''}${Number(selectedReview.weight_delta_kg).toFixed(1)} kg`
      : '—'

  return (
    <section className="rounded-xl border border-hairline bg-surface p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <CalendarRange className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Monthly MacroStack Review</h3>
            <p className="text-xs text-ink-secondary">
              Deterministic monthly statement &amp; consistency overview
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold text-accent-text border border-accent-border">
          <ShieldCheck className="h-3 w-3" />
          <span>Consented</span>
        </span>
      </div>

      {loading ? (
        <div className="h-56 rounded-xl border border-hairline bg-surface-subtle animate-pulse" />
      ) : !selectedReview ? (
        <div className="rounded-xl border border-dashed border-hairline bg-surface-subtle p-8 text-center">
          <CalendarRange className="mx-auto h-7 w-7 text-ink-muted mb-2" />
          <p className="text-sm font-medium text-ink">No unlocked monthly statement yet</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Completed-month statements unlock on the 1st of the following month once {client.full_name || 'the athlete'} logs at least 10 days.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Month Switcher */}
          <div className="flex items-center justify-between rounded-xl border border-hairline bg-surface-subtle px-3 py-2">
            <button
              type="button"
              disabled={selectedIndex >= reviews.length - 1}
              onClick={() => setSelectedIndex((idx) => Math.min(reviews.length - 1, idx + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-accent-border disabled:opacity-35 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold tabular-nums text-ink">
              {formatUkMonthLabel(selectedReview.month_start_date)}
            </span>
            <button
              type="button"
              disabled={selectedIndex <= 0}
              onClick={() => setSelectedIndex((idx) => Math.max(0, idx - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-accent-border disabled:opacity-35 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {/* Headline */}
          {selectedReview.headline ? (
            <div className="rounded-xl border border-accent-border bg-accent-soft p-4">
              <p className="text-sm leading-relaxed text-ink">{selectedReview.headline}</p>
            </div>
          ) : null}

          {/* Core Statement KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-ink-secondary">Consistency</span>
              <div className="mt-1 font-mono tabular-nums text-lg font-bold text-accent-text">
                {selectedReview.consistency_pct}%
              </div>
              <span className="text-[11px] tabular-nums text-ink-muted">
                {selectedReview.on_track_days} / {selectedReview.days_logged} On-Track Days
              </span>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-ink-secondary">Protein Days Hit</span>
              <div className="mt-1 font-mono tabular-nums text-lg font-bold text-ink">
                {selectedReview.protein_hit_days}
              </div>
              <span className="text-[11px] tabular-nums text-ink-muted">of {selectedReview.days_logged} logged days</span>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-ink-secondary">Longest Streak</span>
              <div className="mt-1 font-mono tabular-nums text-lg font-bold text-ink">
                {selectedReview.longest_streak_days}d
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-ink-secondary">Avg Daily Intake</span>
              <div className="mt-1 font-mono tabular-nums text-lg font-bold text-ink">
                {selectedReview.avg_calories.toLocaleString('en-GB')} kcal
              </div>
              <span className="text-[11px] tabular-nums text-ink-muted">{selectedReview.avg_protein}g protein</span>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-ink-secondary">Weight Delta</span>
              <div className="mt-1 font-mono tabular-nums text-lg font-bold text-ink">{weightDeltaLabel}</div>
            </div>
            <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
              <span className="text-ink-secondary">Strongest / Trickiest</span>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                <TrendingUp className="h-3.5 w-3.5 text-accent-text shrink-0" />
                <span className="truncate">{selectedReview.strongest_day_label || '—'}</span>
              </div>
              {selectedReview.trickiest_day_label ? (
                <span className="text-[11px] text-amber-500">
                  Trickiest: {selectedReview.trickiest_day_label}
                </span>
              ) : null}
            </div>
          </div>

          {/* Opt-In Activity Rollup */}
          {shareActivity && activitySummary && (activitySummary.avgSteps > 0 || activitySummary.workouts > 0) ? (
            <div className="rounded-xl border border-hairline bg-surface-subtle p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <Activity className="h-4 w-4 text-accent-text" />
                <span>Shared Monthly Activity</span>
              </div>
              <div className="flex items-center gap-6 font-mono tabular-nums">
                <span className="text-ink-secondary">
                  Avg Steps: <strong className="text-ink">{activitySummary.avgSteps.toLocaleString('en-GB')}</strong>
                </span>
                <span className="text-ink-secondary">
                  Workouts: <strong className="text-ink">{activitySummary.workouts}</strong> ({activitySummary.workoutMinutes} min)
                </span>
              </div>
            </div>
          ) : null}
          {/* Top Meals & Skipped Items */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Flame className="h-3.5 w-3.5 text-accent-text" />
                <span>Most-Logged Meals</span>
              </div>
              {topMeals.length > 0 ? (
                <ul className="space-y-2">
                  {topMeals.map((meal, idx) => (
                    <li
                      key={`${meal.name}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">{meal.name}</p>
                        <p className="text-[11px] tabular-nums text-ink-secondary">
                          {meal.avg_calories} kcal · {meal.avg_protein}g protein avg
                        </p>
                      </div>
                      <span className="rounded-full bg-accent-soft border border-accent-border px-2 py-0.5 font-mono tabular-nums text-[11px] font-semibold text-accent-text shrink-0">
                        {meal.count}x
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-muted">No recurring meals logged this month.</p>
              )}
            </div>

            <div className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-2.5">
              <span className="text-xs font-semibold text-ink block">
                Skipped Slots &amp; Passed Recipes
              </span>
              {skippedMeals.length > 0 ? (
                <ul className="space-y-2">
                  {skippedMeals.map((item, idx) => (
                    <li
                      key={`${item.kind}-${item.label}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">{item.label}</p>
                        <p className="text-[11px] text-ink-secondary">
                          {item.kind === 'slot' ? 'Unlogged meal slot' : 'Passed in discovery'}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] font-semibold text-ink-secondary shrink-0">
                        {item.count}x
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-muted">No skipped slots or passed recipes recorded.</p>
              )}
            </div>
          </div>

          {/* Since Day One & Next Month's Focus */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {sinceDayOne ? (
              <div className="rounded-xl border border-accent-border bg-accent-soft p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent-text">
                  <Award className="h-4 w-4" />
                  <span>Since Day One (<span className="tabular-nums">{sinceDayOne.months_active}</span> months)</span>
                </div>
                <p className="text-xs text-ink-secondary">
                  Started {formatUkMonthLabel(sinceDayOne.first_month)} ·{' '}
                  <span className="font-mono tabular-nums text-ink">{sinceDayOne.total_days_logged}</span> total logged days
                </p>
                {sinceDayOne.total_weight_delta_kg !== null ? (
                  <p className="text-xs font-mono tabular-nums font-semibold text-accent-text">
                    Cumulative weight change:{' '}
                    {sinceDayOne.total_weight_delta_kg > 0 ? '+' : ''}
                    {Number(sinceDayOne.total_weight_delta_kg).toFixed(1)} kg
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Target className="h-4 w-4 text-accent-text" />
                  <span>Next Month&apos;s Focus: {nextFocus.title || 'Keep rhythm steady'}</span>
                </div>
                {nextFocus.metric_label ? (
                  <span className="rounded-full bg-surface px-2 py-0.5 font-mono tabular-nums text-[10px] font-semibold text-accent-text border border-hairline">
                    {nextFocus.metric_label}
                  </span>
                ) : null}
              </div>
              {nextFocus.detail ? (
                <p className="text-xs leading-relaxed text-ink-secondary">{nextFocus.detail}</p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}