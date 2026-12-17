import { useState } from 'react'
import { Sliders, Plus, Trash2, BellRing, ShieldAlert, Check, Edit2 } from 'lucide-react'

export interface LogicFlag {
  id: string
  metric: string
  condition: string
  value: string
  outcome: 'amber' | 'red' | 'prompt'
  label: string
}

export const CustomFlagBuilder = ({ onRuleChange }: { onRuleChange?: (flags: LogicFlag[]) => void }) => {
  const [flags, setFlags] = useState<LogicFlag[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [metric, setMetric] = useState('Calories')
  const [condition, setCondition] = useState('surplus_above')
  const [value, setValue] = useState('20%')
  const [outcome, setOutcome] = useState<'amber' | 'red' | 'prompt'>('amber')
  const [isOpen, setIsOpen] = useState(false)

  const handleStartEdit = (flag: LogicFlag) => {
    setEditingId(flag.id)
    setMetric(flag.metric)
    setCondition(flag.condition)
    setValue(flag.value)
    setOutcome(flag.outcome)
    setIsOpen(true)
  }

  const handleCancel = () => {
    setEditingId(null)
    setIsOpen(false)
  }

  const handleOpenNew = () => {
    setEditingId(null)
    setMetric('Calories')
    setCondition('surplus_above')
    setValue('20%')
    setOutcome('amber')
    setIsOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const label = `${metric} ${condition.replace('_', ' ')} ${value}`

    if (editingId) {
      const updated = flags.map((f) =>
        f.id === editingId
          ? { ...f, metric, condition, value, outcome, label }
          : f
      )
      setFlags(updated)
      onRuleChange?.(updated)
    } else {
      const newFlag: LogicFlag = {
        id: Date.now().toString(),
        metric,
        condition,
        value,
        outcome,
        label,
      }
      const updated = [...flags, newFlag]
      setFlags(updated)
      onRuleChange?.(updated)
    }

    setEditingId(null)
    setIsOpen(false)
  }

  const handleRemove = (id: string) => {
    if (editingId === id) setEditingId(null)
    const updated = flags.filter((f) => f.id !== id)
    setFlags(updated)
    onRuleChange?.(updated)
  }

  return (
    <div className="rounded-xl border border-hairline bg-surface p-6">
      <div className="flex items-center justify-between pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-subtle border border-hairline text-ink-secondary">
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">Custom Query Logic Flags</h3>
            <p className="text-xs text-ink-secondary">Metric → Condition → Outcome alerting rules</p>
          </div>
        </div>
        <button
          onClick={handleOpenNew}
          className="flex items-center gap-1.5 rounded-lg border border-accent-border bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent-text hover:bg-surface-subtle transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Alert Rule</span>
        </button>
      </div>

      {isOpen && (
        <form onSubmit={handleSave} className="mt-4 rounded-xl border border-hairline bg-surface-subtle p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-ink-secondary mb-1">Metric</label>
              <select
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-2 py-1.5 text-xs text-ink"
              >
                <option value="Calories">Daily Calories</option>
                <option value="Protein">Daily Protein</option>
                <option value="Steps RAG">Steps RAG Telemetry</option>
                <option value="Logging Frequency">Logging Frequency</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-ink-secondary mb-1">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-2 py-1.5 text-xs text-ink"
              >
                <option value="surplus_above">Surplus Above</option>
                <option value="deficit_below">Deficit Below</option>
                <option value="equals">Equals</option>
                <option value="missing_for_days">Missing for Days</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-ink-secondary mb-1">Value</label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="e.g. 20% or red"
                className="w-full rounded-lg border border-input-border bg-input px-2 py-1.5 text-xs text-ink"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-ink-secondary mb-1">Outcome</label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value as 'amber' | 'red' | 'prompt')}
                className="w-full rounded-lg border border-input-border bg-input px-2 py-1.5 text-xs text-ink"
              >
                <option value="amber">Amber Warning Flag</option>
                <option value="red">Red Alert Priority</option>
                <option value="prompt">Push Check-in Prompt</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={handleCancel} className="px-3 py-1 text-xs text-ink-secondary hover:text-ink">
              Cancel
            </button>
            <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors">
              <Check className="h-3.5 w-3.5" />
              <span>{editingId ? 'Update Condition' : 'Save Condition'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {flags.length === 0 ? (
          <p className="text-xs text-ink-muted py-1">No custom alerting rules configured yet. Click &quot;New Alert Rule&quot; to establish automated threshold monitoring.</p>
        ) : (
          flags.map((flag) => (
            <div
              key={flag.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs ${
                flag.outcome === 'red'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                  : flag.outcome === 'amber'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                  : 'border-accent-border bg-accent-soft text-accent-text'
              }`}
            >
              {flag.outcome === 'red' ? <ShieldAlert className="h-3.5 w-3.5 shrink-0" /> : <BellRing className="h-3.5 w-3.5 shrink-0" />}
              <span className="font-medium">{flag.label}</span>
              <button
                onClick={() => handleStartEdit(flag)}
                title="Edit rule"
                className="ml-1 text-ink-secondary hover:text-accent-text transition"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleRemove(flag.id)}
                title="Delete rule"
                className="text-ink-secondary hover:text-rose-500 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

