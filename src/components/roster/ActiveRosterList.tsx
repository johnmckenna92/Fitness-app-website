import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronUp, ChevronDown, User, ArrowRight, Snowflake, UserX, ChevronRight } from 'lucide-react'
import type { Tables } from '../../types/database'

type Profile = Tables<'profiles'>

interface ActiveRosterListProps {
  clients: Profile[]
  loading?: boolean
  onUpdateClientState?: (clientId: string, newState: 'active' | 'frozen' | 'deactivated') => void
}

export const ActiveRosterList = ({ clients, loading, onUpdateClientState }: ActiveRosterListProps) => {
  const [activeClients, setActiveClients] = useState<Profile[]>(() =>
    clients.filter((c) => (c.client_state || 'active') === 'active')
  )
  const [showInactive, setShowInactive] = useState(false)

  useEffect(() => {
    setActiveClients(clients.filter((c) => (c.client_state || 'active') === 'active'))
  }, [clients])

  const frozenClients = clients.filter((c) => c.client_state === 'frozen')
  const deactivatedClients = clients.filter((c) => c.client_state === 'deactivated')

  const moveUp = (index: number) => {
    if (index <= 0) return
    const updated = [...activeClients]
    const temp = updated[index - 1]
    updated[index - 1] = updated[index]
    updated[index] = temp
    setActiveClients(updated)
  }

  const moveDown = (index: number) => {
    if (index >= activeClients.length - 1) return
    const updated = [...activeClients]
    const temp = updated[index + 1]
    updated[index + 1] = updated[index]
    updated[index] = temp
    setActiveClients(updated)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-semibold text-white">Clients</h3>
            <p className="text-xs text-zinc-400">Order by priority or routine review sequence</p>
          </div>
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
            {activeClients.length} Active {activeClients.length === 1 ? 'Client' : 'Clients'}
          </span>
        </div>

        <div className="mt-4 divide-y divide-zinc-800/80">
          {loading && activeClients.length === 0 ? (
            <div className="py-6 space-y-2">
              <div className="h-10 rounded-lg bg-zinc-800/40 animate-pulse" />
              <div className="h-10 rounded-lg bg-zinc-800/40 animate-pulse" />
            </div>
          ) : activeClients.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">No active clients found.</div>
          ) : (
            activeClients.map((client, idx) => (
              <div
                key={client.id}
                className="flex items-center justify-between py-3.5 px-2 hover:bg-zinc-800/30 rounded-xl transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="flex flex-col items-center space-y-0.5 text-zinc-500">
                    <button
                      onClick={() => moveUp(idx)}
                      disabled={idx === 0}
                      className="p-0.5 hover:text-white disabled:opacity-20"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[10px] font-mono font-bold text-zinc-400">{idx + 1}</span>
                    <button
                      onClick={() => moveDown(idx)}
                      disabled={idx === activeClients.length - 1}
                      className="p-0.5 hover:text-white disabled:opacity-20"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <Link
                    to={`/client/${client.id}`}
                    className="flex items-center space-x-3 group text-left"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 font-bold border border-zinc-700 group-hover:border-emerald-500/50 transition-colors">
                      {client.full_name?.charAt(0) || <User className="h-4 w-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors">
                          {client.full_name || 'Unnamed Athlete'}
                        </span>
                        {client.account_number && (
                          <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400">
                            {client.account_number}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span>Targets: {client.target_calories || 2000} kcal</span>
                        <span>•</span>
                        <span>{client.target_protein || 150}g P</span>
                        {client.self_managed_macros && (
                          <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-400 font-medium">
                            Self-Managed
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateClientState?.(client.id, 'frozen')}
                    title="Freeze Athlete (Pauses logs, retains seat)"
                    className="flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/40"
                  >
                    <Snowflake className="h-3 w-3" />
                    <span>Freeze</span>
                  </button>
                  <Link
                    to={`/client/${client.id}`}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
                  >
                    <span>Manage</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Inactive / Paused Clients Drawer */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">
        <button
          onClick={() => setShowInactive(!showInactive)}
          className="flex w-full items-center justify-between text-left"
        >
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-zinc-400">Inactive & Paused Clients</span>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
              {frozenClients.length + deactivatedClients.length}
            </span>
          </div>
          <ChevronRight className={`h-4 w-4 text-zinc-400 transition-transform ${showInactive ? 'rotate-90' : ''}`} />
        </button>

        {showInactive && (
          <div className="mt-4 space-y-4 pt-4 border-t border-zinc-800/80">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-cyan-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <Snowflake className="h-3.5 w-3.5" />
                  Paused Clients (Consumes 1 License Seat)
                </span>
                <span className="text-[11px] text-zinc-500">{frozenClients.length} client(s)</span>
              </div>
              {frozenClients.length === 0 ? (
                <p className="text-xs text-zinc-600">No paused clients.</p>
              ) : (
                frozenClients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between py-2 text-xs">
                    <span className="text-zinc-300">{client.full_name || 'Client'}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onUpdateClientState?.(client.id, 'active')}
                        className="text-emerald-400 hover:underline"
                      >
                        Reactivate
                      </button>
                      <button
                        onClick={() => onUpdateClientState?.(client.id, 'deactivated')}
                        className="text-rose-400 hover:underline"
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-zinc-800/60">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <UserX className="h-3.5 w-3.5" />
                  Deactivated Clients (Seat Released)
                </span>
                <span className="text-[11px] text-zinc-500">{deactivatedClients.length} client(s)</span>
              </div>
              {deactivatedClients.length === 0 ? (
                <p className="text-xs text-zinc-600">No deactivated clients.</p>
              ) : (
                deactivatedClients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between py-2 text-xs">
                    <span className="text-zinc-500 line-through">{client.full_name || 'Client'}</span>
                    <button
                      onClick={() => onUpdateClientState?.(client.id, 'active')}
                      className="text-emerald-400 hover:underline"
                    >
                      Reclaim Seat
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

