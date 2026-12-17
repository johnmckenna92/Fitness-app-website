import { useState } from 'react'
import { Flame, Check, Shield } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>

interface MacroGovernancePanelProps {
  client: Profile
  onClientUpdated: (updated: Profile) => void
}

export const MacroGovernancePanel = ({ client, onClientUpdated }: MacroGovernancePanelProps) => {
  const [selfManaged, setSelfManaged] = useState<boolean>(!!client.self_managed_macros)
  const [variance, setVariance] = useState<number>(client.macro_variance || 20)
  const [calories, setCalories] = useState<number>(client.target_calories || 2000)
  const [protein, setProtein] = useState<number>(client.target_protein || 150)
  const [carbs, setCarbs] = useState<number>(client.target_carbs || 220)
  const [fats, setFats] = useState<number>(client.target_fats || 65)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (calories <= 0 || protein < 0 || carbs < 0 || fats < 0) {
      setErrorMsg('Please enter valid positive macro targets.')
      return
    }
    setSaving(true)
    setMsg(null)
    setErrorMsg(null)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          self_managed_macros: selfManaged,
          macro_variance: variance,
          target_calories: calories,
          target_protein: protein,
          target_carbs: carbs,
          target_fats: fats,
          updated_at: new Date().toISOString(),
        })
        .eq('id', client.id)
        .select()
        .single()

      if (error) throw error
      onClientUpdated(data as Profile)
      setMsg('Macro governance protocol saved.')
      setTimeout(() => setMsg(null), 3000)
    } catch (err: unknown) {
      console.error('Update error:', err)
      setErrorMsg(`Failed to save: ${(err as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-hairline bg-surface p-6">
      <div className="flex items-center justify-between pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Flame className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Macro Governance & Tolerances</h3>
            <p className="text-xs text-ink-secondary">Targets, self-management permissions, and bounds</p>
          </div>
        </div>
        {msg && (
          <div className="flex items-center gap-1.5 text-xs text-accent-text">
            <Check className="h-3.5 w-3.5" />
            <span>{msg}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-hairline bg-surface-subtle p-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink">Self-Managed Macros</span>
              {selfManaged ? (
                <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-500 border border-sky-500/20">
                  Athlete Self-Governed
                </span>
              ) : (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-text border border-accent-border">
                  Trainer Enforced
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-secondary max-w-lg">
              When active, client can edit targets in the mobile app. Trainer retains telemetry visibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelfManaged(!selfManaged)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
              selfManaged ? 'bg-sky-500' : 'bg-strong'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                selfManaged ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="rounded-xl border border-hairline bg-surface-subtle p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-xs font-semibold text-ink">Consistency Variance Tolerance</span>
              <p className="text-[11px] text-ink-secondary">Deviations beyond <span className="tabular-nums">±{variance}%</span> trigger alerts.</p>
            </div>
            <span className="font-mono tabular-nums text-sm font-bold text-amber-500">±{variance}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={35}
            step={1}
            value={variance}
            onChange={(e) => setVariance(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Calories (kcal)</label>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(Number(e.target.value))}
              className={`w-full rounded-lg border bg-input px-3 py-2 text-sm tabular-nums text-ink ${
                calories <= 0 ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Protein (g)</label>
            <input
              type="number"
              value={protein}
              onChange={(e) => setProtein(Number(e.target.value))}
              className={`w-full rounded-lg border bg-input px-3 py-2 text-sm tabular-nums text-ink ${
                protein < 0 ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Carbs (g)</label>
            <input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(Number(e.target.value))}
              className={`w-full rounded-lg border bg-input px-3 py-2 text-sm tabular-nums text-ink ${
                carbs < 0 ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Fats (g)</label>
            <input
              type="number"
              value={fats}
              onChange={(e) => setFats(Number(e.target.value))}
              className={`w-full rounded-lg border bg-input px-3 py-2 text-sm tabular-nums text-ink ${
                fats < 0 ? 'border-rose-500' : 'border-input-border'
              }`}
            />
          </div>
        </div>

        {errorMsg && <p className="text-xs text-rose-500">{errorMsg}</p>}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-40 transition-colors"
          >
            <Shield className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Update Protocol Targets'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

