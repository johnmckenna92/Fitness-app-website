import React, { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Flame, Dumbbell, Wheat, Droplet, AlertTriangle, CheckCircle2, X, Loader2, Zap } from 'lucide-react'

export interface ExtractedMacros {
  calories: number | null
  protein: number | null
  carbs: number | null
  fats: number | null
}

export interface ExtractedData {
  macros: ExtractedMacros
  confidence: 'high' | 'medium' | 'low'
  notes: string
  protocol_notes?: string
}

interface Props {
  isOpen: boolean
  onClose: () => void
  clientId: string
  extractedData: ExtractedData | null
  onTargetsApplied: (t: { calories: number; protein: number; carbs: number; fats: number; protocol_notes?: string }) => void
}

const ScanForm: React.FC<{
  clientId: string
  extractedData: ExtractedData
  onClose: () => void
  onTargetsApplied: (t: { calories: number; protein: number; carbs: number; fats: number; protocol_notes?: string }) => void
}> = ({ clientId, extractedData, onClose, onTargetsApplied }) => {
  const [calories, setCalories] = useState(() => (extractedData.macros.calories !== null ? String(extractedData.macros.calories) : ''))
  const [protein, setProtein] = useState(() => (extractedData.macros.protein !== null ? String(extractedData.macros.protein) : ''))
  const [carbs, setCarbs] = useState(() => (extractedData.macros.carbs !== null ? String(extractedData.macros.carbs) : ''))
  const [fats, setFats] = useState(() => (extractedData.macros.fats !== null ? String(extractedData.macros.fats) : ''))
  const [protocolNotes, setProtocolNotes] = useState(() => extractedData.protocol_notes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isFormValid =
    calories.trim() !== '' && protein.trim() !== '' && carbs.trim() !== '' && fats.trim() !== '' &&
    !isNaN(Number(calories)) && !isNaN(Number(protein)) && !isNaN(Number(carbs)) && !isNaN(Number(fats)) &&
    Number(calories) > 0 && Number(protein) >= 0 && Number(carbs) >= 0 && Number(fats) >= 0

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid || saving) return
    setSaving(true)
    setError(null)
    try {
      const payload = {
        target_calories: Math.round(Number(calories)),
        target_protein: Math.round(Number(protein)),
        target_carbs: Math.round(Number(carbs)),
        target_fats: Math.round(Number(fats)),
        protocol_notes: protocolNotes.trim(),
      }
      const { error: err } = await supabase.from('profiles').update(payload).eq('id', clientId)
      if (err) throw err
      onTargetsApplied({
        calories: payload.target_calories,
        protein: payload.target_protein,
        carbs: payload.target_carbs,
        fats: payload.target_fats,
        protocol_notes: payload.protocol_notes,
      })
      onClose()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update client targets.')
    } finally {
      setSaving(false)
    }
  }

  const isWarning = extractedData.confidence === 'low' || extractedData.confidence === 'medium'

  return (
    <>
      {isWarning ? (
        <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-700 dark:text-amber-300">Scan confidence is low. Please double-check these numbers before applying.</p>
            {extractedData.notes && <p className="text-amber-700/90 dark:text-amber-200/90 font-mono text-[11px]">Note: {extractedData.notes}</p>}
          </div>
        </div>
      ) : (
        <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>High confidence extraction. Review the values below before applying.</span>
        </div>
      )}

      <form onSubmit={handleApply} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'c', label: 'Calories (kcal)', val: calories, set: setCalories, icon: Flame, color: 'text-amber-500 dark:text-amber-400' },
            { id: 'p', label: 'Protein (g)', val: protein, set: setProtein, icon: Dumbbell, color: 'text-emerald-500 dark:text-emerald-400' },
            { id: 'cb', label: 'Carbohydrates (g)', val: carbs, set: setCarbs, icon: Wheat, color: 'text-blue-500 dark:text-blue-400' },
            { id: 'f', label: 'Fats (g)', val: fats, set: setFats, icon: Droplet, color: 'text-pink-500 dark:text-pink-400' },
          ].map((f) => (
            <div key={f.id} className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <label className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <f.icon className={`w-3.5 h-3.5 ${f.color}`} />
                <span>{f.label} *</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="Blank"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full bg-transparent text-base font-bold text-zinc-900 dark:text-white font-mono focus:outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            Protocol Guidelines (Visible to Client & MacroStack)
          </label>
          <textarea
            value={protocolNotes}
            onChange={(e) => setProtocolNotes(e.target.value)}
            rows={3}
            placeholder="Qualitative rules, meal timings, dietary restrictions, or specific protocols..."
            className="w-full bg-transparent text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none resize-none leading-relaxed"
          />
        </div>

        {!isFormValid && <p className="text-[11px] text-zinc-500 font-mono italic">* All 4 target fields must have valid positive values to apply.</p>}
        {error && <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-300 text-xs">{error}</div>}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <button type="button" onClick={onClose} disabled={saving} className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isFormValid || saving}
            className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{saving ? 'Applying Targets...' : 'Apply Targets'}</span>
          </button>
        </div>
      </form>
    </>
  )
}

export const ScanConfirmationModal: React.FC<Props> = ({ isOpen, onClose, clientId, extractedData, onTargetsApplied }) => {
  if (!isOpen || !extractedData) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 dark:bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 text-left">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">Apply Extracted Targets?</h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Review and adjust prescribed daily macronutrient targets.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <ScanForm clientId={clientId} extractedData={extractedData} onClose={onClose} onTargetsApplied={onTargetsApplied} />
      </div>
    </div>
  )
}