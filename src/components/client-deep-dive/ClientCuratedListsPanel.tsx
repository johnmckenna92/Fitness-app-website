import { useEffect, useState } from 'react'
import { ListChecks, ShieldAlert } from 'lucide-react'
import { supabase } from '../../lib/supabase'

interface TrainerList {
  id: string
  name: string
  base_category: string | null
}

interface ClientAssignment {
  id: string
  list_id: string
  mode: 'boost' | 'restrict'
  is_active: boolean
}

interface ClientCuratedListsPanelProps {
  clientId: string
  trainerId: string
}

export const ClientCuratedListsPanel = ({ clientId, trainerId }: ClientCuratedListsPanelProps) => {
  const [lists, setLists] = useState<TrainerList[]>([])
  const [assignments, setAssignments] = useState<ClientAssignment[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadData = async () => {
    const [{ data: listData }, { data: assignData }] = await Promise.all([
      (supabase as any)
        .from('trainer_recipe_lists')
        .select('id, name, base_category')
        .eq('trainer_id', trainerId)
        .eq('is_active', true)
        .order('name'),
      (supabase as any)
        .from('client_assigned_lists')
        .select('id, list_id, mode, is_active')
        .eq('client_id', clientId)
        .eq('trainer_id', trainerId)
        .eq('is_active', true),
    ])
    setLists((listData || []) as TrainerList[])
    setAssignments((assignData || []) as ClientAssignment[])
  }

  useEffect(() => {
    if (clientId && trainerId) void loadData()
  }, [clientId, trainerId])

  const handleToggleAssign = async (listId: string, currentlyAssigned: boolean) => {
    setBusyId(listId)
    try {
      if (currentlyAssigned) {
        await (supabase as any)
          .from('client_assigned_lists')
          .delete()
          .eq('client_id', clientId)
          .eq('list_id', listId)
      } else {
        await (supabase as any).from('client_assigned_lists').upsert(
          {
            client_id: clientId,
            trainer_id: trainerId,
            list_id: listId,
            mode: 'boost',
            is_active: true,
          },
          { onConflict: 'client_id,list_id' }
        )
      }
      await loadData()
    } finally {
      setBusyId(null)
    }
  }

  const handleChangeMode = async (listId: string, mode: 'boost' | 'restrict') => {
    setBusyId(listId)
    try {
      await (supabase as any)
        .from('client_assigned_lists')
        .update({ mode })
        .eq('client_id', clientId)
        .eq('list_id', listId)
      await loadData()
    } finally {
      setBusyId(null)
    }
  }

  const assignmentByList = new Map(assignments.map((a) => [a.list_id, a]))

  return (
    <div className="space-y-3 border-t border-zinc-800 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Curated Recipe Lists</h3>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
          <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
          Client allergens &amp; exclusions always take precedence
        </span>
      </div>

      {lists.length === 0 ? (
        <p className="text-xs text-zinc-400">
          No curated recipe lists created yet. Create one under Manage Templates → Curated Recipe Lists.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {lists.map((list) => {
            const assigned = assignmentByList.get(list.id)
            const isBusy = busyId === list.id
            return (
              <div
                key={list.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{list.name}</p>
                  <p className="text-[11px] text-zinc-400">
                    {list.base_category ? `${list.base_category.toUpperCase()} scope` : 'All categories'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {assigned && (
                    <select
                      disabled={isBusy}
                      value={assigned.mode}
                      onChange={(e) => void handleChangeMode(list.id, e.target.value as 'boost' | 'restrict')}
                      className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] font-semibold text-zinc-100"
                    >
                      <option value="boost">Boost</option>
                      <option value="restrict">Restrict</option>
                    </select>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleAssign(list.id, Boolean(assigned))}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      assigned
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                        : 'border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {assigned ? 'Assigned' : 'Assign'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
