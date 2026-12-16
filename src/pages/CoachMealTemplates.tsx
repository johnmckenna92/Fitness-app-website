import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Utensils, Plus, Trash2, Lock, Unlock, Save, Sparkles } from 'lucide-react'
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
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div className="flex items-center gap-3">
              <Utensils className="h-6 w-6 text-emerald-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Coach Master Meal Templates</h1>
                <p className="text-xs text-zinc-400">Define Training &amp; Rest day slot distributions; clients receive scaled daily instances.</p>
              </div>
            </div>
            <Link to="/roster" className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:text-white">
              Back to Clients
            </Link>
          </div>
          {loading ? (
            <div className="h-64 rounded-2xl border border-zinc-800 bg-zinc-900/40 animate-pulse" />
          ) : !hasSmartKitchen ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center space-y-3">
              <Sparkles className="h-8 w-8 text-emerald-400 mx-auto" />
              <h2 className="text-lg font-bold text-white">Smart Kitchen Add-On Required</h2>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                Activate Smart Kitchen in Licenses &amp; Features to build Master Meal Templates and enable ±10% client swaps.
              </p>
              <Link to="/add-ons" className="inline-block rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950">
                Go to Licenses &amp; Features
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold ${activeTab === 'templates' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  Master Templates
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lists')}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold ${activeTab === 'lists' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  Curated Recipe Lists
                </button>
              </div>

              {activeTab === 'lists' && user ? (
                <CuratedRecipeListsTab trainerId={user.id} />
              ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
                <h2 className="text-base font-bold text-white">{editingId ? 'Edit Master Template' : 'New Master Template'}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Template Title (e.g. Lean Recomp 4-Meal)"
                    className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                  />
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional coach notes"
                    className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                    {(['training', 'rest'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDayMode(m)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${dayMode === m ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400'}`}
                      >
                        {m === 'training' ? 'Training Day Slots' : 'Rest Day Slots'}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={addSlot} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <Plus className="h-3.5 w-3.5" /> Add Slot
                  </button>
                </div>

                <div className="space-y-2">
                  {activeSlots.map((slot, idx) => (
                    <div key={slot.slot_id} className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                      <select
                        value={slot.meal_type}
                        onChange={(e) => updateSlot(idx, { meal_type: e.target.value as TemplateSlotDraft['meal_type'] })}
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100"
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
                        className="flex-1 min-w-[120px] rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100"
                      />
                      <input
                        type="number"
                        value={slot.target_pct}
                        onChange={(e) => updateSlot(idx, { target_pct: Number(e.target.value) || 0 })}
                        className="w-16 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100"
                      />
                      <span className="text-xs text-zinc-500">%</span>
                      <button
                        type="button"
                        onClick={() => updateSlot(idx, { locked: !slot.locked, allow_swaps: slot.locked })}
                        className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:text-white"
                      >
                        {slot.locked ? <Lock className="h-3.5 w-3.5 text-amber-400" /> : <Unlock className="h-3.5 w-3.5 text-emerald-400" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSlots((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg p-1.5 text-zinc-500 hover:text-rose-400"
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
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : editingId ? 'Update Template' : 'Save Master Template'}</span>
                </button>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-3">
                <h2 className="text-base font-bold text-white">Saved Templates ({templates.length})</h2>
                {templates.length === 0 ? (
                  <p className="text-xs text-zinc-400">No templates yet. Create your first Master Template to assign to clients.</p>
                ) : (
                  templates.map((tpl) => (
                    <div key={tpl.id} className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 flex items-center justify-between gap-2">
                      <button type="button" onClick={() => editTemplate(tpl)} className="text-left flex-1">
                        <p className="text-sm font-semibold text-white">{tpl.title}</p>
                        <p className="text-xs text-zinc-400">
                          {Array.isArray(tpl.training_day_slots) ? tpl.training_day_slots.length : 0} training slots
                        </p>
                      </button>
                      <button type="button" onClick={() => void handleDelete(tpl.id)} className="p-1.5 text-zinc-500 hover:text-rose-400">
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
