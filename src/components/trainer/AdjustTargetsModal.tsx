import React, { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Flame, Dumbbell, Wheat, Droplet, CheckCircle2, X, Loader2, Sliders } from 'lucide-react'

interface Props {
  isOpen: boolean
  onClose: () => void
  clientId: string
  currentTargets: {
    calories: number | null
    protein: number | null
    carbs: number | null
    fats: number | null
  }
  onSuccess: (targets: { calories: number; protein: number; carbs: number; fats: number }) => void
}

export const AdjustTargetsModal: React.FC<Props> = ({ isOpen, onClose, clientId, currentTargets, onSuccess }) => {
  const [calories, setCalories] = useState(() => (currentTargets.calories !== null ? String(currentTargets.calories) : ''))
  const [protein, setProtein] = useState(() => (currentTargets.protein !== null ? String(currentTargets.protein) : ''))
  const [carbs, setCarbs] = useState(() => (currentTargets.carbs !== null ? String(currentTargets.carbs) : ''))
  const [fats, setFats] = useState(() => (currentTargets.fats !== null ? String(currentTargets.fats) : ''))

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const isFormValid =
    calories.trim() !== '' &&
    protein.trim() !== '' &&
    carbs.trim() !== '' &&
    fats.trim() !== '' &&
    !isNaN(Number(calories)) &&
    !isNaN(Number(protein)) &&
    !isNaN(Number(carbs)) &&
    !isNaN(Number(fats)) &&
    Number(calories) > 0 &&
    Number(protein) >= 0 &&
    Number(carbs) >= 0 &&
    Number(fats) >= 0

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid || saving) return
    setSaving(true)
    setError(null)

    try {
      const newTargets = {
        target_calories: Number(calories),
        target_protein: Number(protein),
        target_carbs: Number(carbs),
        target_fats: Number(fats),
      }

      const { error: updateErr } = await supabase
        .from('profiles')
        .update(newTargets)
        .eq('id', clientId)

      if (updateErr) throw updateErr

      onSuccess({
        calories: newTargets.target_calories,
        protein: newTargets.target_protein,
        carbs: newTargets.target_carbs,
        fats: newTargets.target_fats,
      })
      onClose()
    } catch (err: unknown) {
      console.error('[AdjustTargetsModal] Error updating targets:', err)
      const message = err instanceof Error ? err.message : 'Failed to update targets. Please try again.'
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 dark:bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 text-left">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">Adjust Targets</h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Manually override client macros.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleApply} className="space-y-4 mt-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                Calories (kcal)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition outline-none"
                placeholder="2000"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-emerald-500" />
                Protein (g)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition outline-none"
                placeholder="150"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Wheat className="w-3.5 h-3.5 text-blue-500" />
                Carbs (g)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition outline-none"
                placeholder="200"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-pink-500" />
                Fats (g)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition outline-none"
                placeholder="60"
              />
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200 dark:border-zinc-800 mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid || saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{saving ? 'Saving...' : 'Save Targets'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
