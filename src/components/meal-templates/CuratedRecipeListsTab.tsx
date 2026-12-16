import { useEffect, useState } from 'react'
import { ListChecks, Plus, Search, Trash2, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'

interface TrainerRecipeListRow {
  id: string
  trainer_id: string
  name: string
  description: string | null
  base_category: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null
  is_active: boolean
  updated_at: string
}

interface RecipeSummary {
  id: number
  title: string
  calories: number | null
  protein: number | null
  carbs: number | null
  fats: number | null
  meal_types: string[] | null
}

interface CuratedRecipeListsTabProps {
  trainerId: string
}

export const CuratedRecipeListsTab = ({ trainerId }: CuratedRecipeListsTabProps) => {
  const [lists, setLists] = useState<TrainerRecipeListRow[]>([])
  const [selectedListId, setSelectedListId] = useState<string | null>(null)
  const [listItems, setListItems] = useState<RecipeSummary[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<RecipeSummary[]>([])
  const [searching, setSearching] = useState(false)

  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newCategory, setNewCategory] = useState<string>('')
  const [saving, setSaving] = useState(false)

  const loadLists = async () => {
    const { data } = await (supabase as any)
      .from('trainer_recipe_lists')
      .select('*')
      .eq('trainer_id', trainerId)
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
    const rows = (data || []) as TrainerRecipeListRow[]
    setLists(rows)
    if (rows.length > 0 && !selectedListId) {
      setSelectedListId(rows[0].id)
    }
  }

  useEffect(() => {
    if (trainerId) void loadLists()
  }, [trainerId])

  useEffect(() => {
    async function loadItems() {
      if (!selectedListId) {
        setListItems([])
        return
      }
      const { data: items } = await (supabase as any)
        .from('trainer_recipe_list_items')
        .select('recipe_id, sort_order')
        .eq('list_id', selectedListId)
        .order('sort_order', { ascending: true })
      const ids = (items || []).map((i: any) => i.recipe_id)
      if (ids.length === 0) {
        setListItems([])
        return
      }
      const { data: recipes } = await supabase
        .from('recipes')
        .select('id, title, calories, protein, carbs, fats, meal_types')
        .in('id', ids)
      const byId = new Map((recipes || []).map((r) => [r.id, r]))
      setListItems(ids.map((id: number) => byId.get(id)).filter(Boolean) as RecipeSummary[])
    }
    void loadItems()
  }, [selectedListId])


  useEffect(() => {
    let active = true
    async function runSearch() {
      setSearching(true)
      try {
        let q = supabase
          .from('recipes')
          .select('id, title, calories, protein, carbs, fats, meal_types')
          .neq('source', 'fatsecret_cache')
          .limit(20)
        if (searchQuery.trim()) {
          q = q.ilike('title', `%${searchQuery.trim()}%`)
        }
        const { data } = await q
        if (active) setSearchResults((data || []) as RecipeSummary[])
      } finally {
        if (active) setSearching(false)
      }
    }
    void runSearch()
    return () => {
      active = false
    }
  }, [searchQuery])

  const handleCreateList = async () => {
    if (!newName.trim()) return
    setSaving(true)
    try {
      const { data } = await (supabase as any)
        .from('trainer_recipe_lists')
        .insert({
          trainer_id: trainerId,
          name: newName.trim(),
          description: newDesc.trim() || null,
          base_category: newCategory || null,
          is_active: true,
        })
        .select('*')
        .single()
      if (data) {
        setNewName('')
        setNewDesc('')
        setNewCategory('')
        await loadLists()
        setSelectedListId(data.id)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteList = async (id: string) => {
    await (supabase as any).from('trainer_recipe_lists').delete().eq('id', id)
    if (selectedListId === id) setSelectedListId(null)
    await loadLists()
  }

  const handleAddRecipe = async (recipe: RecipeSummary) => {
    if (!selectedListId) return
    const { error } = await (supabase as any).from('trainer_recipe_list_items').upsert(
      {
        list_id: selectedListId,
        recipe_id: recipe.id,
        sort_order: listItems.length,
      },
      { onConflict: 'list_id,recipe_id' }
    )
    if (!error) {
      setListItems((prev) => (prev.some((r) => r.id === recipe.id) ? prev : [...prev, recipe]))
    }
  }

  const handleRemoveRecipe = async (recipeId: number) => {
    if (!selectedListId) return
    await (supabase as any)
      .from('trainer_recipe_list_items')
      .delete()
      .eq('list_id', selectedListId)
      .eq('recipe_id', recipeId)
    setListItems((prev) => prev.filter((r) => r.id !== recipeId))
  }

  const selectedList = lists.find((l) => l.id === selectedListId) || null
  const memberIds = new Set(listItems.map((i) => i.id))


  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
        <div className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">Curated Lists ({lists.length})</h2>
        </div>

        <div className="space-y-2 border-b border-zinc-800 pb-4">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="List Name (e.g. High-Protein Breakfasts)"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
          />
          <input
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Optional description"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
          >
            <option value="">All Meal Categories</option>
            <option value="breakfast">Breakfast Only</option>
            <option value="lunch">Lunch Only</option>
            <option value="dinner">Dinner Only</option>
            <option value="snack">Snack Only</option>
          </select>
          <button
            type="button"
            disabled={saving || !newName.trim()}
            onClick={() => void handleCreateList()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{saving ? 'Creating...' : 'Create List'}</span>
          </button>
        </div>

        <div className="space-y-2">
          {lists.map((l) => (
            <div
              key={l.id}
              className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                selectedListId === l.id
                  ? 'border-emerald-500/60 bg-emerald-500/10'
                  : 'border-zinc-800 bg-zinc-950/70'
              }`}
            >
              <button type="button" onClick={() => setSelectedListId(l.id)} className="flex-1 text-left">
                <p className="text-sm font-semibold text-white">{l.name}</p>
                <p className="text-[11px] text-zinc-400">
                  {l.base_category ? `${l.base_category.toUpperCase()} scope` : 'All categories'}
                </p>
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteList(l.id)}
                className="p-1.5 text-zinc-500 hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2 space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
        {selectedList ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-white">{selectedList.name}</h2>
                <p className="text-xs text-zinc-400">
                  {selectedList.description || 'Add recipes below, then assign this list to clients in Boost or Restrict mode.'}
                </p>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                {listItems.length} recipes
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Included Recipes</h3>
              {listItems.length === 0 ? (
                <p className="text-xs text-zinc-500">No recipes added yet. Search the catalogue below to add recipes.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {listItems.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">{r.title}</p>
                        <p className="text-[11px] text-zinc-400">
                          {Math.round(Number(r.calories) || 0)} kcal · {Math.round(Number(r.protein) || 0)}g P
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveRecipe(r.id)}
                        className="p-1 text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-zinc-800 pt-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search catalogue or custom recipes to add..."
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-zinc-100"
                />
              </div>
              {searching ? (
                <p className="text-xs text-zinc-500">Searching recipes...</p>
              ) : (
                <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
                  {searchResults.map((r) => {
                    const added = memberIds.has(r.id)
                    return (
                      <button
                        key={r.id}
                        type="button"
                        disabled={added}
                        onClick={() => void handleAddRecipe(r)}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left ${
                          added
                            ? 'border-emerald-500/30 bg-emerald-500/10 opacity-70'
                            : 'border-zinc-800 bg-zinc-950/60 hover:border-emerald-500/50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-zinc-100">{r.title}</p>
                          <p className="text-[11px] text-zinc-400">
                            {Math.round(Number(r.calories) || 0)} kcal · {Math.round(Number(r.protein) || 0)}g P
                          </p>
                        </div>
                        {added ? (
                          <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <Plus className="h-4 w-4 shrink-0 text-emerald-400" />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-xs text-zinc-400">
            Select or create a curated recipe list on the left to manage its recipes.
          </div>
        )}
      </div>
    </div>
  )
}
