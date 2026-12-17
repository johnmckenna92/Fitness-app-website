import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Utensils, Plus, Trash2, Lock, Unlock, Save } from 'lucide-react'
import { SEO } from '../components/seo/SEO'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { isAddonSuiteActive } from '../components/marketplace/addonCatalog'
import { CuratedRecipeListsTab } from '../components/meal-templates/CuratedRecipeListsTab'
import type { Tables } from '../types/database'

type MealTemplateRow = Tables<'coach_meal_templates'>

interface TemplateSlotDraft {
  slot_id: string
  meal_type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
  label: string
  target_pct: number
  title?: string
  calories?: number
  protein?: number
  carbs?: number
  fats?: number
  locked?: boolean
  allow_swaps?: boolean
}

const DEFAULT_SLOTS: TemplateSlotDraft[] = [
  { slot_id: 'slot_1', meal_type: 'Breakfast', label: 'Breakfast', target_pct: 25, allow_swaps: true, locked: false },
  { slot_id: 'slot_2', meal_type: 'Lunch', label: 'Lunch', target_pct: 35, allow_swaps: true, locked: false },
  { slot_id: 'slot_3', meal_type: 'Dinner', label: 'Dinner', target_pct: 30, allow_swaps: true, locked: false },
  { slot_id: 'slot_4', meal_type: 'Snack', label: 'Snack', target_pct: 10, allow_swaps: true, locked: false },
]

export const CoachMealTemplates = () => {
  const { user } = useAuth()
  const [activeAddons, setActiveAddons] = useState<string[]>([])
  const [templates, setTemplates] = useState<MealTemplateRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dayMode, setDayMode] = useState<'training' | 'rest'>('training')
  const [activeTab, setActiveTab] = useState<'templates' | 'lists'>('templates')
  const [trainingSlots, setTrainingSlots] = useState<TemplateSlotDraft[]>(DEFAULT_SLOTS)
  const [restSlots, setRestSlots] = useState<TemplateSlotDraft[]>(DEFAULT_SLOTS)

  const hasSmartKitchen = isAddonSuiteActive(activeAddons, 'smart_kitchen')

  useEffect(() => {
    async function load() {
      if (!user) return
      setLoading(true)
      try {
        const [{ data: lic }, { data: tplData }] = await Promise.all([
          supabase.from('trainer_licenses').select('add_ons').eq('trainer_id', user.id).maybeSingle(),
          supabase.from('coach_meal_templates').select('*').eq('trainer_id', user.id).order('updated_at', { ascending: false }),
        ])
        if (lic?.add_ons && Array.isArray(lic.add_ons)) setActiveAddons(lic.add_ons as string[])
        if (tplData) setTemplates(tplData)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const activeSlots = dayMode === 'training' ? trainingSlots : restSlots
  const setActiveSlots = dayMode === 'training' ? setTrainingSlots : setRestSlots

  const handleSaveTemplate = async () => {
    if (!user || !title.trim()) return
    setSaving(true)
    try {
      const payload = {
        trainer_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        training_day_slots: trainingSlots as unknown as MealTemplateRow['training_day_slots'],
        rest_day_slots: restSlots as unknown as MealTemplateRow['rest_day_slots'],
        updated_at: new Date().toISOString(),
      }
      if (editingId) {
        const { data } = await supabase.from('coach_meal_templates').update(payload).eq('id', editingId).select('*').single()
        if (data) setTemplates((prev) => prev.map((t) => (t.id === editingId ? data : t)))
      } else {
        const { data } = await supabase.from('coach_meal_templates').insert(payload).select('*').single()
        if (data) setTemplates((prev) => [data, ...prev])
      }
      setEditingId(null)
      setTitle('')
      setDescription('')
      setTrainingSlots(DEFAULT_SLOTS)
      setRestSlots(DEFAULT_SLOTS)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    await supabase.from('coach_meal_templates').delete().eq('id', id)
    setTemplates((prev) => prev.filter((t) => t.id !== id))
  }

  const updateSlot = (idx: number, patch: Partial<TemplateSlotDraft>) => {
    setActiveSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)))
  }

  const addSlot = () => {
    setActiveSlots((prev) => [
      ...prev,
      { slot_id: `slot_${Date.now()}`, meal_type: 'Snack', label: `Meal ${prev.length + 1}`, target_pct: 10, allow_swaps: true, locked: false },
    ])
  }

  const editTemplate = (tpl: MealTemplateRow) => {
    setEditingId(tpl.id)
    setTitle(tpl.title)
    setDescription(tpl.description || '')
    setTrainingSlots(Array.isArray(tpl.training_day_slots) ? (tpl.training_day_slots as unknown as TemplateSlotDraft[]) : DEFAULT_SLOTS)
    setRestSlots(Array.isArray(tpl.rest_day_slots) ? (tpl.rest_day_slots as unknown as TemplateSlotDraft[]) : DEFAULT_SLOTS)
  }

  return (
    <>
      <SEO title="Meal Templates | MacroStack Trainer Workspace" description="Create Coach Master Meal Templates with Training & Rest day slots." />
      <div className="min-h-screen bg-canvas text-ink">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
            <div className="flex items-center gap-3">
              <Utensils className="h-6 w-6 text-accent-text" />
              <div>
                <h1 className="text-2xl font-bold text-ink">Coach Master Meal Templates</h1>
                <p className="text-xs text-ink-secondary">Define Training &amp; Rest day slot distributions; clients receive scaled daily instances.</p>
              </div>
            </div>
            <Link to="/roster" className="rounded-lg border border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-subtle transition-colors">
              Back to Clients
            </Link>
          </div>
          {loading ? (
            <div className="h-64 rounded-xl border border-hairline bg-surface animate-pulse" />
          ) : !hasSmartKitchen ? (
            <div className="rounded-xl border border-hairline bg-surface p-8 text-center space-y-3">
              <Utensils className="h-8 w-8 text-accent-text mx-auto" />
              <h2 className="text-lg font-bold text-ink">Smart Kitchen Add-On Required</h2>
              <p className="text-sm text-ink-secondary max-w-md mx-auto">
                Activate Smart Kitchen in Licences &amp; Features to build Master Meal Templates and enable ±10% client swaps.
              </p>
              <Link to="/add-ons" className="inline-block rounded-lg bg-accent hover:bg-accent-hover px-4 py-2 text-xs font-semibold text-on-accent transition-colors">
                Go to Licences &amp; Features
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="inline-flex rounded-xl border border-hairline bg-surface-subtle p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === 'templates' ? 'bg-accent text-on-accent' : 'text-ink-secondary hover:text-ink'}`}
                >
                  Master Templates
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lists')}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === 'lists' ? 'bg-accent text-on-accent' : 'text-ink-secondary hover:text-ink'}`}
                >
                  Curated Recipe Lists
                </button>
              </div>

              {activeTab === 'lists' && user ? (
                <CuratedRecipeListsTab trainerId={user.id} />
              ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-xl border border-hairline bg-surface p-6 space-y-4">
                <h2 className="text-base font-bold text-ink">{editingId ? 'Edit Master Template' : 'New Master Template'}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Template Title (e.g. Lean Recomp 4-Meal)"
                    className="rounded-lg border border-input-border bg-input px-3 py-2 text-sm text-ink"
                  />
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional coach notes"
                    className="rounded-lg border border-input-border bg-input px-3 py-2 text-sm text-ink"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex rounded-xl border border-hairline bg-surface-subtle p-1">
                    {(['training', 'rest'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDayMode(m)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${dayMode === m ? 'bg-accent text-on-accent' : 'text-ink-secondary hover:text-ink'}`}
                      >
                        {m === 'training' ? 'Training Day Slots' : 'Rest Day Slots'}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={addSlot} className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text hover:underline">
                    <Plus className="h-3.5 w-3.5" /> Add Slot
                  </button>
                </div>

                <div className="space-y-2">
                  {activeSlots.map((slot, idx) => (
                    <div key={slot.slot_id} className="flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-surface-subtle p-3">
                      <select
                        value={slot.meal_type}
                        onChange={(e) => updateSlot(idx, { meal_type: e.target.value as TemplateSlotDraft['meal_type'] })}
                        className="rounded-lg border border-input-border bg-input px-2 py-1.5 text-xs text-ink"
                      >
                        <option value="Breakfast">Breakfast</option>
                        <option value="Lunch">Lunch</option>
                        <option value="Dinner">Dinner</option>
                        <option value="Snack">Snack</option>
                      </select>
                      <input
                        value={slot.label}
                        onChange={(e) => updateSlot(idx, { label: e.target.value })}
                        placeholder="Slot label"
                        className="flex-1 min-w-[120px] rounded-lg border border-input-border bg-input px-2.5 py-1.5 text-xs text-ink"
                      />
                      <input
                        type="number"
                        value={slot.target_pct}
                        onChange={(e) => updateSlot(idx, { target_pct: Number(e.target.value) || 0 })}
                        className="w-16 rounded-lg border border-input-border bg-input px-2 py-1.5 text-xs tabular-nums text-ink"
                      />
                      <span className="text-xs text-ink-muted">%</span>
                      <button
                        type="button"
                        onClick={() => updateSlot(idx, { locked: !slot.locked, allow_swaps: slot.locked })}
                        className="rounded-lg border border-hairline bg-surface p-1.5 text-ink-secondary hover:text-ink"
                      >
                        {slot.locked ? <Lock className="h-3.5 w-3.5 text-amber-500" /> : <Unlock className="h-3.5 w-3.5 text-accent-text" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlots((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg p-1.5 text-ink-muted hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={saving || !title.trim()}
                  onClick={() => void handleSaveTemplate()}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-50 transition-colors"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : editingId ? 'Update Template' : 'Save Master Template'}</span>
                </button>
              </div>

              <div className="rounded-xl border border-hairline bg-surface p-6 space-y-3">
                <h2 className="text-base font-bold text-ink">Saved Templates (<span className="tabular-nums">{templates.length}</span>)</h2>
                {templates.length === 0 ? (
                  <p className="text-xs text-ink-secondary">No templates yet. Create your first Master Template to assign to clients.</p>
                ) : (
                  templates.map((tpl) => (
                    <div key={tpl.id} className="rounded-xl border border-hairline bg-surface-subtle p-3 flex items-center justify-between gap-2">
                      <button type="button" onClick={() => editTemplate(tpl)} className="text-left flex-1">
                        <p className="text-sm font-semibold text-ink">{tpl.title}</p>
                        <p className="text-xs tabular-nums text-ink-secondary">
                          {Array.isArray(tpl.training_day_slots) ? tpl.training_day_slots.length : 0} training slots
                        </p>
                      </button>
                      <button type="button" onClick={() => void handleDelete(tpl.id)} className="p-1.5 text-ink-muted hover:text-rose-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
