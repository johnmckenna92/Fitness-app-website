import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, TrendingUp, Lock, Check, AlertCircle, ShieldCheck, ArrowRight, Footprints } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { isAddonSuiteActive } from '../marketplace/addonCatalog'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>

interface TrainingAndActivityPanelProps {
  client: Profile
  activeAddons: string[]
  onClientUpdated: (updated: Profile) => void
}

const WEEK_DAYS: Array<{ value: number; label: string }> = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
]

export const TrainingAndActivityPanel = ({
  client,
  activeAddons,
  onClientUpdated,
}: TrainingAndActivityPanelProps) => {
  const hasAdaptiveBlueprint = isAddonSuiteActive(activeAddons, 'adaptive_performance')
  const hasDynamicActivity = isAddonSuiteActive(activeAddons, 'adaptive_performance')
  const isDeactivated = client.client_state === 'deactivated'

  const [trainingDays, setTrainingDays] = useState<number[]>(
    Array.isArray(client.training_days) && client.training_days.length > 0
      ? client.training_days
      : [1, 3, 5]
  )
  const [trainingDayMode, setTrainingDayMode] = useState<'manual' | 'adaptive'>(
    client.training_day_mode === 'adaptive' ? 'adaptive' : 'manual'
  )
  const [dynamicActivityEnabled, setDynamicActivityEnabled] = useState<boolean>(
    Boolean(client.dynamic_activity_enabled)
  )
  const [stepGoal, setStepGoal] = useState<number>(client.step_goal ?? 10000)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    setTrainingDays(
      Array.isArray(client.training_days) && client.training_days.length > 0
        ? client.training_days
        : [1, 3, 5]
    )
    setTrainingDayMode(client.training_day_mode === 'adaptive' ? 'adaptive' : 'manual')
    setDynamicActivityEnabled(Boolean(client.dynamic_activity_enabled))
    setStepGoal(client.step_goal ?? 10000)
  }, [client.id, client.training_days, client.training_day_mode, client.dynamic_activity_enabled, client.step_goal])

  const toggleDay = (dayValue: number) => {
    if (isDeactivated || !hasAdaptiveBlueprint) return
    setTrainingDays((prev) =>
      prev.includes(dayValue)
        ? prev.filter((d) => d !== dayValue)
        : [...prev, dayValue].sort((a, b) => a - b)
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDeactivated) return

    setSaving(true)
    setMsg(null)
    try {
      const clampedStepGoal = Math.min(100000, Math.max(1000, Math.round(Number(stepGoal) || 10000)))
      const updatePayload: {
        training_days?: number[]
        training_day_mode?: string
        dynamic_activity_enabled?: boolean
        step_goal: number
        updated_at: string
      } = {
        step_goal: clampedStepGoal,
        updated_at: new Date().toISOString(),
      }

      if (hasAdaptiveBlueprint) {
        updatePayload.training_days = trainingDays
        updatePayload.training_day_mode = trainingDayMode
      }
      if (hasDynamicActivity) {
        updatePayload.dynamic_activity_enabled = dynamicActivityEnabled
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', client.id)
        .select()
        .single()

      if (error) throw error
      onClientUpdated(data as Profile)
      setMsg({ type: 'success', text: 'Training & activity protocol saved.' })
      setTimeout(() => setMsg(null), 3000)
    } catch (err: unknown) {
      console.error('Training & activity update error:', err)
      setMsg({
        type: 'error',
        text: `Failed to save: ${(err as Error).message || 'Unable to update protocol.'}`,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-hairline bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Training Schedule & Dynamic Activity</h3>
            <p className="text-xs text-ink-secondary">
              Weekly training-day blueprint and on-device rolling activity scaling
            </p>
          </div>
        </div>
        {msg && (
          <div className={`flex items-center gap-1.5 text-xs ${msg.type === 'success' ? 'text-accent-text' : 'text-rose-500'}`}>
            {msg.type === 'success' ? <Check className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
            <span>{msg.text}</span>
          </div>
        )}
      </div>

      {isDeactivated && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
          <span>
            This athlete is currently deactivated. Unlinked or deactivated client profiles are read-only and cannot be modified.
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* Section 0: Daily Step Goal (Zero-Medical Compliance) */}
        <div className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Footprints className="h-4 w-4 text-accent-text" />
                <span className="text-sm font-semibold text-ink">Daily Step Goal</span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                Sets the athlete&apos;s daily step target for on-device RAG compliance pacing (<span className="tabular-nums">1,000 – 100,000</span>).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1000}
                max={100000}
                step={500}
                disabled={isDeactivated}
                value={stepGoal}
                onChange={(e) => setStepGoal(Number(e.target.value))}
                className="w-28 rounded-lg border border-input-border bg-input px-3 py-2 text-sm font-semibold tabular-nums text-ink focus:border-accent focus:outline-none disabled:opacity-50"
              />
              <span className="text-xs font-medium text-ink-secondary">steps/day</span>
            </div>
          </div>
        </div>

        {/* Section 1: Weekly Training Schedule & Protocol Mode */}
        {hasAdaptiveBlueprint ? (
          <div className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent-text" />
                  <span className="text-sm font-semibold text-ink">
                    Weekly Training Schedule & Protocol Mode
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Assign scheduled training days (Mon–Sun) or enable adaptive wearable workout detection.
                </p>
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-surface border border-hairline">
                <button
                  type="button"
                  disabled={isDeactivated}
                  onClick={() => setTrainingDayMode('manual')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                    trainingDayMode === 'manual' ? 'bg-surface-subtle text-ink border border-hairline' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  Manual
                </button>
                <button
                  type="button"
                  disabled={isDeactivated}
                  onClick={() => setTrainingDayMode('adaptive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                    trainingDayMode === 'adaptive' ? 'bg-accent text-on-accent' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  Adaptive
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-ink-secondary mb-2">
                Prescribed Training Days (<span className="tabular-nums">{trainingDays.length}</span> selected)
              </div>
              <div className="grid grid-cols-7 gap-2">
                {WEEK_DAYS.map((day) => {
                  const selected = trainingDays.includes(day.value)
                  return (
                    <button
                      key={day.value}
                      type="button"
                      disabled={isDeactivated}
                      onClick={() => toggleDay(day.value)}
                      className={`py-2 px-1 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-50 ${
                        selected
                          ? 'border-accent-border bg-accent-soft text-accent-text'
                          : 'border-hairline bg-surface text-ink-secondary hover:border-strong hover:text-ink'
                      }`}
                    >
                      {day.label}
                    </button>
                  )
                })}
              </div>
              {trainingDayMode === 'adaptive' && (
                <p className="mt-2.5 text-[11px] text-accent-text">
                  Adaptive mode active: wearable workout sessions detected on the athlete&apos;s device will automatically trigger training-day macro targets.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-hairline bg-surface-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface border border-hairline text-ink-muted">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">Adaptive Training Blueprint</span>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-secondary border border-hairline">
                    ADD-ON LOCKED
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Unlock weekly training-day assignment and automatic wearable workout detection for all active clients.
                </p>
              </div>
            </div>
            <Link
              to="/add-ons"
              className="inline-flex items-center gap-1.5 shrink-0 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent-text hover:bg-surface transition-colors"
            >
              <span>Enable in Marketplace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Section 2: Dynamic Activity Level */}
        {hasDynamicActivity ? (
          <div className="rounded-xl border border-hairline bg-surface-subtle p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-sky-500" />
                  <span className="text-sm font-semibold text-ink">Dynamic Activity Level</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                      dynamicActivityEnabled
                        ? 'bg-sky-500/10 text-sky-500 border-sky-500/20'
                        : 'bg-surface text-ink-secondary border-hairline'
                    }`}
                  >
                    {dynamicActivityEnabled ? '7-Day Scaling Active' : 'Static Baseline'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary max-w-xl">
                  Dynamically scales daily calorie and carbohydrate targets based on the athlete&apos;s 7-day rolling activity without overwriting your prescribed baseline targets.
                </p>
              </div>

              <button
                type="button"
                disabled={isDeactivated}
                onClick={() => setDynamicActivityEnabled((prev) => !prev)}
                aria-label="Toggle Dynamic Activity Level"
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out disabled:opacity-50 ${
                  dynamicActivityEnabled ? 'bg-sky-500' : 'bg-strong'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                    dynamicActivityEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-hairline bg-surface p-2.5 text-[11px] text-ink-secondary">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-text shrink-0 mt-0.5" />
              <span>
                Privacy safeguard: rolling 7-day activity calculations run entirely on-device. Raw wearable and Health Connect telemetry is never transmitted or stored remotely.
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-hairline bg-surface-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface border border-hairline text-ink-muted">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">Dynamic Activity Level</span>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-secondary border border-hairline">
                    ADD-ON LOCKED
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  Enable responsive 7-day rolling calorie and carbohydrate scaling computed privately on your client&apos;s device.
                </p>
              </div>
            </div>
            <Link
              to="/add-ons"
              className="inline-flex items-center gap-1.5 shrink-0 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent-text hover:bg-surface transition-colors"
            >
              <span>Enable in Marketplace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || isDeactivated}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-40 transition-colors"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Training & Activity Protocol'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
