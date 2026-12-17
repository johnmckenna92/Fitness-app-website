import { useCallback, useEffect, useState } from 'react'
import { ListChecks, ShieldAlert } from 'lucide-react'
import { supabase } from '../../lib/supabase'

interface DynamicFilterChain<T = unknown> extends PromiseLike<{ data: T[] | null; error: { message: string } | null }> {
  eq: (col: string, val: unknown) => DynamicFilterChain<T>
  order: (col: string, opts?: { ascending?: boolean }) => DynamicFilterChain<T>
}

interface DynamicDbClient {
  from: (table: string) => {
    select: <T = unknown>(cols: string) => DynamicFilterChain<T>
    update: (row: Record<string, unknown>) => DynamicFilterChain
    upsert: (row: Record<string, unknown>, opts?: { onConflict?: string }) => Promise<{ error: { message: string } | null }>
    delete: () => DynamicFilterChain
  }
}

const dynamicDb = supabase as unknown as DynamicDbClient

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

  const loadData = useCallback(async () => {
    const [{ data: listData }, { data: assignData }] = await Promise.all([
      dynamicDb
        .from('trainer_recipe_lists')
        .select<TrainerList>('id, name, base_category')
        .eq('trainer_id', trainerId)
        .eq('is_active', true)
        .order('name'),
      dynamicDb
        .from('client_assigned_lists')
        .select<ClientAssignment>('id, list_id, mode, is_active')
        .eq('client_id', clientId)
        .eq('trainer_id', trainerId)
        .eq('is_active', true),
    ])
    setLists(listData || [])
    setAssignments(assignData || [])
  }, [clientId, trainerId])

  useEffect(() => {
    if (clientId && trainerId) void loadData()
  }, [clientId, trainerId, loadData])

  const handleToggleAssign = async (listId: string, currentlyAssigned: boolean) => {
    setBusyId(listId)
    try {
      if (currentlyAssigned) {
        await dynamicDb
          .from('client_assigned_lists')
          .delete()
          .eq('client_id', clientId)
          .eq('list_id', listId)
      } else {
        await dynamicDb.from('client_assigned_lists').upsert(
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
      await dynamicDb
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
    <div className="space-y-3 border-t border-hairline pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-accent-text" />
          <h3 className="text-sm font-bold text-ink">Curated Recipe Lists</h3>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-ink-secondary">
          <ShieldAlert className="h-3.5 w-3.5 text-accent-text" />
          Client allergens &amp; exclusions always take precedence
        </span>
      </div>

      {lists.length === 0 ? (
        <p className="text-xs text-ink-secondary">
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
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-surface-subtle p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{list.name}</p>
                  <p className="text-[11px] text-ink-secondary">
                    {list.base_category ? `${list.base_category.toUpperCase()} scope` : 'All categories'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {assigned && (
                    <select
                      disabled={isBusy}
                      value={assigned.mode}
                      onChange={(e) => void handleChangeMode(list.id, e.target.value as 'boost' | 'restrict')}
                      className="rounded-lg border border-input-border bg-input px-2 py-1 text-[11px] font-semibold text-ink"
                    >
                      <option value="boost">Boost</option>
                      <option value="restrict">Restrict</option>
                    </select>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleAssign(list.id, Boolean(assigned))}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      assigned
                        ? 'border border-accent-border bg-accent-soft text-accent-text'
                        : 'border border-hairline bg-surface text-ink-secondary hover:text-ink'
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
