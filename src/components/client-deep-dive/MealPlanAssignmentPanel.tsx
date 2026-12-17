import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Utensils, RefreshCw, CheckCircle2, Lock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { isAddonSuiteActive } from '../marketplace/addonCatalog'
import { ClientCuratedListsPanel } from './ClientCuratedListsPanel'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>
type MealTemplateRow = Tables<'coach_meal_templates'>
type DailyInstanceRow = Tables<'client_daily_meal_instances'>

interface DailyMealSlot {
  slot_id: string
  label: string
  option_group?: string
  locked?: boolean
  logged?: boolean
  title?: string
  calories?: number
  protein?: number
  carbs?: number
  fats?: number
}

interface MealPlanAssignmentPanelProps {
  client: Profile
  activeAddons: string[]
  onClientUpdated: (updated: Partial<Profile>) => void
}

export const MealPlanAssignmentPanel = ({
  client,
  activeAddons,
  onClientUpdated,
}: MealPlanAssignmentPanelProps) => {
  const hasSmartKitchen = isAddonSuiteActive(activeAddons, 'smart_kitchen')
  const [templates, setTemplates] = useState<MealTemplateRow[]>([])
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(client.assigned_meal_template_id || '')
  const [todayInstance, setTodayInstance] = useState<DailyInstanceRow | null>(null)
  const [saving, setSaving] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const todayStr = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    async function load() {
      if (!client.trainer_id || !hasSmartKitchen) return
      const [{ data: tplData }, { data: instData }] = await Promise.all([
        supabase.from('coach_meal_templates').select('*').eq('trainer_id', client.trainer_id).eq('is_active', true).order('title'),
        supabase.from('client_daily_meal_instances').select('*').eq('user_id', client.id).eq('instance_date', todayStr).maybeSingle(),
      ])
      if (tplData) setTemplates(tplData)
      if (instData) setTodayInstance(instData)
    }
    load()
  }, [client.id, client.trainer_id, hasSmartKitchen, todayStr])

  const handleAssignTemplate = async (nextId: string) => {
    setSelectedTemplateId(nextId)
    setSaving(true)
    try {
      const val = nextId || null
      const profilesTable = (supabase as unknown as {
        from: (t: string) => {
          update: (v: { assigned_meal_template_id: string | null }) => {
            eq: (col: string, id: string) => Promise<{ error: { message: string } | null }>
          }
        }
      }).from('profiles')
      const { error } = await profilesTable.update({ assigned_meal_template_id: val }).eq('id', client.id)
      if (!error) onClientUpdated({ assigned_meal_template_id: val })
    } finally {
      setSaving(false)
    }
  }

  const handleForceRegenerate = async () => {
    setRegenerating(true)
    try {
      const { data } = await supabase.functions.invoke('meal-engine', {
        body: { action: 'get_or_generate_daily_instance', target_user_id: client.id, target_date: todayStr, force_regenerate: true },
      })
      if (data?.instance) setTodayInstance(data.instance as DailyInstanceRow)
    } finally {
      setRegenerating(false)
    }
  }

  if (!hasSmartKitchen) {
    return (
      <section className="rounded-xl border border-hairline bg-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Utensils className="h-5 w-5 text-accent-text" />
            <div>
              <h2 className="text-base font-bold text-ink">Meal Engine Assignment</h2>
              <p className="text-xs text-ink-secondary">
                Requires Smart Kitchen add-on to assign Master Meal Templates and inspect ±10% client swaps.
              </p>
            </div>
          </div>
          <Link to="/add-ons" className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover transition-colors">
            Unlock Smart Kitchen
          </Link>
        </div>
      </section>
    )
  }

  const slots = Array.isArray(todayInstance?.slots) ? (todayInstance.slots as unknown as DailyMealSlot[]) : []

  return (
    <section className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Utensils className="h-5 w-5 text-accent-text" />
          <div>
            <h2 className="text-base font-bold text-ink">Meal Engine — Master Template &amp; Daily Instance</h2>
            <p className="text-xs text-ink-secondary">
              Assign a Master Template; client receives a scaled daily instance with bounded ±10% swaps.
            </p>
          </div>
        </div>
        <Link to="/meal-templates" className="text-xs font-semibold text-accent-text hover:underline">
          Manage Templates →
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={selectedTemplateId}
          disabled={saving}
          onChange={(e) => void handleAssignTemplate(e.target.value)}
          className="flex-1 min-w-[220px] rounded-lg border border-input-border bg-input px-3 py-2 text-sm text-ink"
        >
          <option value="">No Master Template Assigned</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={regenerating || !selectedTemplateId}
          onClick={() => void handleForceRegenerate()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-ink hover:border-strong disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
          <span>Sync Today&apos;s Instance</span>
        </button>
      </div>

      {todayInstance && (
        <div className="space-y-2 pt-2 border-t border-hairline">
          <div className="flex items-center justify-between text-xs text-ink-secondary">
            <span className="tabular-nums">Today ({todayInstance.instance_date}) · {todayInstance.is_training_day ? 'Training Day' : 'Rest Day'}</span>
            <span className="tabular-nums">Target: {todayInstance.target_calories} kcal · {todayInstance.target_protein}g P</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {slots.map((s) => (
              <div key={s.slot_id} className="rounded-xl border border-hairline bg-surface-subtle p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-accent-text">{s.label}</span>
                  <div className="flex items-center gap-1.5">
                    {s.option_group && (
                      <span className="rounded bg-surface border border-hairline px-1.5 py-0.5 text-[10px] text-ink-secondary">Option {s.option_group}</span>
                    )}
                    {s.locked && <Lock className="h-3 w-3 text-ink-muted" />}
                    {s.logged && <CheckCircle2 className="h-3.5 w-3.5 text-accent-text" />}
                  </div>
                </div>
                <p className="mt-1 font-semibold text-ink">{s.title}</p>
                <p className="tabular-nums text-ink-secondary">{s.calories} kcal · {s.protein}g P · {s.carbs}g C · {s.fats}g F</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {client.trainer_id && (
        <ClientCuratedListsPanel clientId={client.id} trainerId={client.trainer_id} />
      )}
    </section>
  )
}