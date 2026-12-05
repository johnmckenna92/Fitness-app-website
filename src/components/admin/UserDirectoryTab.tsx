import React, { useEffect, useState, useCallback } from 'react'
import { Search, Users, Zap, ShieldAlert, ShieldCheck, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { adminService, type AdminUserFilter, type AdminUserRow } from '../../services/adminService'

const FILTERS: { id: AdminUserFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'free', label: 'Free' },
  { id: 'pro', label: 'Pro' },
  { id: 'athlete', label: 'Athlete' },
  { id: 'trainer', label: 'Trainer' },
  { id: 'trial', label: 'Trial' },
  { id: 'suspended', label: 'Suspended' },
]

interface UserDirectoryTabProps {
  refreshSignal: number
  onSelectTrial: (user: AdminUserRow) => void
  onSelectSuspend: (user: AdminUserRow) => void
}

export const UserDirectoryTab: React.FC<UserDirectoryTabProps> = ({
  refreshSignal,
  onSelectTrial,
  onSelectSuspend,
}) => {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filter, setFilter] = useState<AdminUserFilter>('all')
  const [page, setPage] = useState(1)
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const pageSize = 20

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [searchInput])

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminService.listUsers({
        search: debouncedSearch,
        filter,
        page,
        page_size: pageSize,
      })
      setUsers(res.users)
      setTotal(res.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user directory.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, filter, page, refreshSignal])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">User & Trainer Directory</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{total} matching accounts</p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-9 pr-3 py-2 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setFilter(f.id)
              setPage(1)
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === f.id
                ? 'bg-emerald-500 text-zinc-950'
                : 'border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500">{error}</div>}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
          <span className="text-xs">Loading directory...</span>
        </div>
      ) : users.length === 0 ? (
        <div className="py-12 text-center text-xs text-zinc-500 dark:text-zinc-400">No accounts match your current filter.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <th className="py-3 pr-4 font-semibold">Account</th>
                <th className="py-3 px-4 font-semibold">Tier / Role</th>
                <th className="py-3 px-4 font-semibold">Trial</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">30d Calls</th>
                <th className="py-3 pl-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/70">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-zinc-900 dark:text-white">{u.full_name || 'Unnamed Account'}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">{u.email || u.id}</div>
                  </td>
                  <td className="py-3 px-4 capitalize">
                    <span className="rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                      {u.effective_tier}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {u.has_active_trial && u.trial_ends_at ? (
                      <span className="text-[11px] text-sky-500 font-medium capitalize">
                        {u.trial_tier} until {new Date(u.trial_ends_at).toLocaleDateString('en-GB')}
                      </span>
                    ) : <span className="text-zinc-400">-</span>}
                  </td>
                  <td className="py-3 px-4">
                    {u.is_banned ? (
                      <span className="rounded-full bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-500">Suspended</span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">Active</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-zinc-700 dark:text-zinc-300">{u.usage_30d}</td>
                  <td className="py-3 pl-4 text-right whitespace-nowrap space-x-1.5">
                    <button type="button" onClick={() => onSelectTrial(u)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                      <Zap className="h-3 w-3 text-emerald-500" />
                      <span>Trial</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSuspend(u)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        u.is_banned
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                          : 'border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'
                      }`}
                    >
                      {u.is_banned ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                      <span>{u.is_banned ? 'Unban' : 'Suspend'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-4 text-xs text-zinc-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
