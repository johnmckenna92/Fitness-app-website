import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, ArrowRight, Snowflake, Search, Users } from 'lucide-react'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>
type RosterFilter = 'active' | 'frozen' | 'deactivated'

interface ActiveRosterListProps {
  clients: Profile[]
  loading?: boolean
  onUpdateClientState?: (clientId: string, newState: 'active' | 'frozen' | 'deactivated') => void
}

export const ActiveRosterList = ({ clients, loading, onUpdateClientState }: ActiveRosterListProps) => {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<RosterFilter>('active')
  const [search, setSearch] = useState('')

  const activeClients = useMemo(
    () => clients.filter((c) => (c.client_state || 'active') === 'active'),
    [clients]
  )
  const frozenClients = useMemo(
    () => clients.filter((c) => c.client_state === 'frozen'),
    [clients]
  )
  const deactivatedClients = useMemo(
    () => clients.filter((c) => c.client_state === 'deactivated'),
    [clients]
  )

  const listForTab =
    filter === 'active'
      ? activeClients
      : filter === 'frozen'
        ? frozenClients
        : deactivatedClients

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return listForTab
    return listForTab.filter(
      (c) =>
        (c.full_name || '').toLowerCase().includes(q) ||
        (c.account_number || '').toLowerCase().includes(q)
    )
  }, [listForTab, search])

  const tabs: { id: RosterFilter; label: string; count: number }[] = [
    { id: 'active', label: 'Active', count: activeClients.length },
    { id: 'frozen', label: 'Paused', count: frozenClients.length },
    { id: 'deactivated', label: 'Deactivated', count: deactivatedClients.length },
  ]

  return (
    <div className="rounded-xl border border-hairline bg-surface overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-hairline">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-hairline w-fit">
          {tabs.map((tab) => {
            const isSelected = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-surface text-ink border border-hairline'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.5 rounded bg-surface-subtle text-[10px] font-mono tabular-nums text-ink-muted">
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client or MS-ID..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-input border border-input-border text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {filter !== 'active' && (
        <div className="px-4 py-2 bg-surface-subtle border-b border-hairline text-[11px] text-ink-secondary flex items-center gap-2">
          <Snowflake className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          <span>
            {filter === 'frozen'
              ? 'Paused clients retain their history and each consumes 1 Licence Seat.'
              : 'Deactivated clients are read-only and their Licence Seat has been released.'}
          </span>
        </div>
      )}

      {/* Table */}
      {loading && clients.length === 0 ? (
        <div className="p-6 space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-surface-subtle animate-pulse" />
          ))}
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="py-12 px-4 text-center space-y-2">
          <Users className="w-6 h-6 text-ink-muted mx-auto" />
          <p className="text-xs font-semibold text-ink">
            {search.trim() ? 'No matching clients found' : `No ${filter === 'frozen' ? 'paused' : filter} clients`}
          </p>
          <p className="text-[11px] text-ink-muted">
            {search.trim()
              ? 'Try clearing your search query.'
              : 'Invite a client using a single-use MS-XXXXXX code to get started.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <th className="py-2.5 px-4 font-semibold">Client</th>
                <th className="py-2.5 px-4 font-semibold">Daily Target</th>
                <th className="py-2.5 px-4 font-semibold">Protein</th>
                <th className="py-2.5 px-4 font-semibold">Tolerance</th>
                <th className="py-2.5 px-4 font-semibold">Mode</th>
                <th className="py-2.5 px-4 font-semibold">Last Sync</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredClients.map((client) => (
                <tr
                  key={client.id}
                  onClick={() => navigate(`/client/${client.id}`)}
                  className="hover:bg-surface-subtle cursor-pointer transition-colors group"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft border border-accent-border text-accent-text font-bold text-xs shrink-0">
                        {client.full_name?.charAt(0)?.toUpperCase() || <User className="h-3.5 w-3.5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-ink group-hover:text-accent-text transition-colors truncate">
                            {client.full_name || 'Unnamed Client'}
                          </span>
                          {client.account_number && (
                            <span className="rounded bg-surface-subtle border border-hairline px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-ink-muted">
                              {client.account_number}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-ink">
                    {client.target_calories ? `${client.target_calories} kcal` : '—'}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-ink-secondary">
                    {client.target_protein ? `${client.target_protein} g` : '—'}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-ink-secondary">
                    ±{client.macro_variance || 5}%
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        client.self_managed_macros
                          ? 'bg-surface-subtle border-hairline text-ink-secondary'
                          : 'bg-accent-soft border-accent-border text-accent-text'
                      }`}
                    >
                      {client.self_managed_macros ? 'Self-Managed' : 'Coach Managed'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-ink-muted">
                    {client.updated_at
                      ? new Date(client.updated_at).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Pending'}
                  </td>
                  <td
                    className="py-3 px-4 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-2">
                      {filter === 'active' && (
                        <button
                          type="button"
                          onClick={() => onUpdateClientState?.(client.id, 'frozen')}
                          title="Pause Client (Consumes 1 Licence Seat)"
                          className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-subtle px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:text-ink hover:border-strong transition"
                        >
                          <Snowflake className="h-3 w-3" />
                          <span>Pause</span>
                        </button>
                      )}
                      {filter !== 'active' && (
                        <button
                          type="button"
                          onClick={() => onUpdateClientState?.(client.id, 'active')}
                          className="rounded-lg border border-accent-border bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent-text hover:opacity-90 transition"
                        >
                          Reactivate
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/client/${client.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg bg-accent hover:bg-accent-hover px-3 py-1 text-[11px] font-semibold text-on-accent transition"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

