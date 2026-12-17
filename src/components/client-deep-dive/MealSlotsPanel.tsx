import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Utensils,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>
type UserMealSlot = Tables<'user_meal_slots'>
type BaseMealCategory = UserMealSlot['base_category']

interface MealSlotsPanelProps {
  client: Profile
}

interface DraftSnapshot {
  slots: UserMealSlot[]
  removedIds: string[]
}

const BASE_CATEGORIES: Array<{ value: BaseMealCategory; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snacks' },
]

const STANDARD_SLOTS: Array<{
  name: string
  base_category: BaseMealCategory
  calorie_share_pct: number
}> = [
  { name: 'Breakfast', base_category: 'breakfast', calorie_share_pct: 25 },
  { name: 'Lunch', base_category: 'lunch', calorie_share_pct: 35 },
  { name: 'Dinner', base_category: 'dinner', calorie_share_pct: 30 },
  { name: 'Snack', base_category: 'snack', calorie_share_pct: 10 },
]

function buildBalancedShares(count: number): number[] {
  if (count <= 0) return []
  const base = Math.floor(100 / count)
  const remainder = 100 - base * count
  return Array.from({ length: count }, (_, idx) => (idx === 0 ? base + remainder : base))
}

export const MealSlotsPanel: React.FC<MealSlotsPanelProps> = ({ client }) => {
  const isDeactivated = client.client_state === 'deactivated'
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedSnapshot, setSavedSnapshot] = useState<UserMealSlot[]>([])
  const [draftSlots, setDraftSlots] = useState<UserMealSlot[]>([])
  const [removedIds, setRemovedIds] = useState<string[]>([])
  const [historyPast, setHistoryPast] = useState<DraftSnapshot[]>([])
  const [historyFuture, setHistoryFuture] = useState<DraftSnapshot[]>([])
  const [isDirty, setIsDirty] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)

  const buildDefaultSlots = useCallback(
    (prefix = 'default'): UserMealSlot[] =>
      STANDARD_SLOTS.map((s, idx) => ({
        id: `${prefix}-${s.base_category}-${idx}`,
        user_id: client.id,
        name: s.name,
        base_category: s.base_category,
        calorie_share_pct: s.calorie_share_pct,
        sort_order: idx,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })),
    [client.id]
  )

  const loadSlots = useCallback(async () => {
    if (!client.id) return
    setLoading(true)
    setErrorMsg(null)
    try {
      const { data, error } = await supabase
        .from('user_meal_slots')
        .select('*')
        .eq('user_id', client.id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })

      if (error) throw error

      const resolved: UserMealSlot[] =
        data && data.length > 0
          ? data.map((row) => ({
              ...row,
              calorie_share_pct: Number(row.calorie_share_pct) || 0,
              sort_order: Number(row.sort_order) || 0,
            }))
          : buildDefaultSlots('default')

      setSavedSnapshot(resolved.map((s) => ({ ...s })))
      setDraftSlots(resolved.map((s) => ({ ...s })))
      setRemovedIds([])
      setHistoryPast([])
      setHistoryFuture([])
      setIsDirty(false)
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Could not load meal slots.')
    } finally {
      setLoading(false)
    }
  }, [client.id, buildDefaultSlots])

  useEffect(() => {
    void loadSlots()
  }, [loadSlots])

  const totalPct = useMemo(
    () => Math.round(draftSlots.reduce((sum, s) => sum + (Number(s.calorie_share_pct) || 0), 0)),
    [draftSlots]
  )

  const hasEmptyName = useMemo(
    () => draftSlots.some((s) => !s.name.trim()),
    [draftSlots]
  )
  const commitDraft = useCallback(
    (nextSlots: UserMealSlot[], nextRemoved: string[] = removedIds) => {
      setHistoryPast((prev) => [
        ...prev.slice(-24),
        { slots: draftSlots.map((s) => ({ ...s })), removedIds: [...removedIds] },
      ])
      setHistoryFuture([])
      setDraftSlots(nextSlots)
      setRemovedIds(nextRemoved)
      setIsDirty(true)
      setErrorMsg(null)
      setSavedNotice(false)
    },
    [draftSlots, removedIds]
  )

  const handleUndo = () => {
    if (historyPast.length === 0) return
    const previous = historyPast[historyPast.length - 1]
    setHistoryPast((prev) => prev.slice(0, -1))
    setHistoryFuture((prev) => [
      ...prev,
      { slots: draftSlots.map((s) => ({ ...s })), removedIds: [...removedIds] },
    ])
    setDraftSlots(previous.slots)
    setRemovedIds(previous.removedIds)
    setErrorMsg(null)
    setIsDirty(
      JSON.stringify(previous.slots) !== JSON.stringify(savedSnapshot) ||
        previous.removedIds.length > 0
    )
  }

  const handleRedo = () => {
    if (historyFuture.length === 0) return
    const next = historyFuture[historyFuture.length - 1]
    setHistoryFuture((prev) => prev.slice(0, -1))
    setHistoryPast((prev) => [
      ...prev,
      { slots: draftSlots.map((s) => ({ ...s })), removedIds: [...removedIds] },
    ])
    setDraftSlots(next.slots)
    setRemovedIds(next.removedIds)
    setErrorMsg(null)
    setIsDirty(
      JSON.stringify(next.slots) !== JSON.stringify(savedSnapshot) ||
        next.removedIds.length > 0
    )
  }

  const handleRevert = () => {
    setDraftSlots(savedSnapshot.map((s) => ({ ...s })))
    setRemovedIds([])
    setHistoryPast([])
    setHistoryFuture([])
    setIsDirty(false)
    setErrorMsg(null)
  }

  const handleAutoBalance = () => {
    const shares = buildBalancedShares(draftSlots.length)
    commitDraft(
      draftSlots.map((s, idx) => ({ ...s, calorie_share_pct: shares[idx] ?? 0 }))
    )
  }

  const handleAddSlot = () => {
    commitDraft([
      ...draftSlots,
      {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: client.id,
        name: 'Pre-Workout',
        base_category: 'snack',
        calorie_share_pct: 10,
        sort_order: draftSlots.length,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ])
  }

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= draftSlots.length) return
    const next = [...draftSlots]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    commitDraft(next.map((s, idx) => ({ ...s, sort_order: idx })))
  }

  const handleRemove = (slot: UserMealSlot) => {
    if (draftSlots.length <= 1) {
      setErrorMsg('Keep at least one active meal slot.')
      return
    }
    const next = draftSlots.filter((s) => s.id !== slot.id)
    const nextRemoved =
      !slot.id.startsWith('draft-') && !slot.id.startsWith('default-')
        ? [...removedIds, slot.id]
        : removedIds
    commitDraft(next, nextRemoved)
  }

  const handleResetStandard = () => {
    const persistedIds = draftSlots
      .map((s) => s.id)
      .filter((id) => id && !id.startsWith('draft-') && !id.startsWith('default-'))
    const mergedRemoved = Array.from(new Set([...removedIds, ...persistedIds]))
    commitDraft(buildDefaultSlots(`draft-${Date.now()}`), mergedRemoved)
  }

  const handleSave = async () => {
    if (isDeactivated || saving) return
    if (hasEmptyName) {
      setErrorMsg('Every meal slot must have a name.')
      return
    }
    if (totalPct !== 100) {
      setErrorMsg(`Calorie shares total ${totalPct}%. Adjust shares or click Auto-balance 100%.`)
      return
    }

    setSaving(true)
    setErrorMsg(null)
    try {
      const realRemoved = removedIds.filter(
        (id) => id && !id.startsWith('default-') && !id.startsWith('draft-')
      )
      if (realRemoved.length > 0) {
        await Promise.all(
          realRemoved.map((id) =>
            supabase
              .from('user_meal_slots')
              .update({ is_active: false })
              .eq('id', id)
              .eq('user_id', client.id)
          )
        )
      }

      for (let idx = 0; idx < draftSlots.length; idx++) {
        const slot = draftSlots[idx]
        const isNew = slot.id.startsWith('draft-') || slot.id.startsWith('default-')
        const cleanName = slot.name.trim()
        const share = Math.max(0, Math.min(100, Number(slot.calorie_share_pct) || 0))

        if (isNew) {
          const { error } = await supabase.from('user_meal_slots').insert({
            user_id: client.id,
            name: cleanName,
            base_category: slot.base_category,
            calorie_share_pct: share,
            sort_order: idx,
            is_active: true,
          })
          if (error) throw error
        } else {
          const { error } = await supabase
            .from('user_meal_slots')
            .update({
              name: cleanName,
              base_category: slot.base_category,
              calorie_share_pct: share,
              sort_order: idx,
              is_active: true,
            })
            .eq('id', slot.id)
            .eq('user_id', client.id)
          if (error) throw error
        }
      }

      await loadSlots()
      setSavedNotice(true)
      setTimeout(() => setSavedNotice(false), 3000)
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Failed to save meal slots.')
    } finally {
      setSaving(false)
    }
  }

  const pctInvalid = totalPct !== 100

  return (
    <section className="rounded-xl border border-hairline bg-surface p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <Utensils className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">Custom Meal Slots</h2>
            <p className="text-xs text-ink-secondary">
              Configure daily meal structure and calorie share percentages (must equal 100%).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={isDeactivated || saving || historyPast.length === 0}
            aria-label="Undo meal slot edit"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface-subtle text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={isDeactivated || saving || historyFuture.length === 0}
            aria-label="Redo meal slot edit"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface-subtle text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${
              pctInvalid
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                : 'border-accent-border bg-accent-soft text-accent-text'
            }`}
          >
            {totalPct}%
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-40 rounded-xl border border-hairline bg-surface-subtle animate-pulse" />
      ) : (
        <div className="space-y-3">
          {draftSlots.map((slot, idx) => (
            <div
              key={slot.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-hairline bg-surface-subtle p-3"
            >
              <input
                type="text"
                value={slot.name}
                disabled={isDeactivated || saving}
                maxLength={40}
                onChange={(e) =>
                  commitDraft(
                    draftSlots.map((s) =>
                      s.id === slot.id ? { ...s, name: e.target.value } : s
                    )
                  )
                }
                placeholder="Slot name"
                className={`min-w-[160px] flex-1 rounded-lg border bg-input px-3 py-1.5 text-xs font-semibold text-ink focus:outline-none ${
                  !slot.name.trim()
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-input-border focus:border-accent'
                }`}
              />

              <select
                value={slot.base_category}
                disabled={isDeactivated || saving}
                onChange={(e) =>
                  commitDraft(
                    draftSlots.map((s) =>
                      s.id === slot.id
                        ? { ...s, base_category: e.target.value as BaseMealCategory }
                        : s
                    )
                  )
                }
                className="rounded-lg border border-input-border bg-input px-2.5 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-none"
              >
                {BASE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  disabled={isDeactivated || saving}
                  value={Math.round(Number(slot.calorie_share_pct) || 0)}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(100, Number(e.target.value) || 0))
                    commitDraft(
                      draftSlots.map((s) =>
                        s.id === slot.id ? { ...s, calorie_share_pct: val } : s
                      )
                    )
                  }}
                  className={`w-16 rounded-lg border bg-input px-2 py-1.5 text-right text-xs font-bold tabular-nums text-ink focus:outline-none ${
                    pctInvalid
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-input-border focus:border-accent'
                  }`}
                />
                <span className="text-xs text-ink-muted">%</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={isDeactivated || saving || idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label="Move slot up"
                  className="rounded-lg border border-hairline bg-surface p-1.5 text-ink-secondary hover:text-ink disabled:opacity-35 transition-colors"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isDeactivated || saving || idx === draftSlots.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label="Move slot down"
                  className="rounded-lg border border-hairline bg-surface p-1.5 text-ink-secondary hover:text-ink disabled:opacity-35 transition-colors"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isDeactivated || saving || draftSlots.length <= 1}
                  onClick={() => handleRemove(slot)}
                  aria-label={`Remove ${slot.name}`}
                  className="rounded-lg border border-hairline bg-surface p-1.5 text-rose-500 hover:bg-rose-500/10 disabled:opacity-35 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isDeactivated || saving}
            onClick={handleAddSlot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-text hover:bg-accent hover:text-on-accent disabled:opacity-40 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Slot</span>
          </button>

          <button
            type="button"
            disabled={isDeactivated || saving || draftSlots.length === 0}
            onClick={handleAutoBalance}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40 transition-colors ${
              pctInvalid
                ? 'border-accent-border bg-accent-soft text-accent-text'
                : 'border-hairline bg-surface-subtle text-ink-secondary hover:text-ink'
            }`}
          >
            Auto-balance 100%
          </button>

          {isDirty && (
            <button
              type="button"
              disabled={isDeactivated || saving}
              onClick={handleRevert}
              className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Revert Changes</span>
            </button>
          )}

          <button
            type="button"
            disabled={isDeactivated || saving}
            onClick={handleResetStandard}
            className="rounded-lg border border-hairline bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors"
          >
            Reset to Standard 4 Slots
          </button>
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
          <button
            type="button"
            disabled={isDeactivated || saving || !isDirty}
            onClick={() => void handleSave()}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-45 transition-colors"
          >
            {saving ? 'Saving...' : 'Save Meal Slots'}
          </button>
        </div>
      </div>

      {errorMsg ? (
        <p className="text-xs font-medium text-rose-500">{errorMsg}</p>
      ) : pctInvalid ? (
        <p className="text-xs font-medium text-rose-500">
          Calorie shares total {totalPct}%. Must equal 100% before saving.
        </p>
      ) : null}
    </section>
  )
}
