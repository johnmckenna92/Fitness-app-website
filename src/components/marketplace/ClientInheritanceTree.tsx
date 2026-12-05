import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react'
import type { Tables } from '../../types/database'
import { ADDON_CATALOG } from './addonCatalog'

type Profile = Tables<'profiles'>

interface ClientInheritanceTreeProps {
  activeAddons: string[]
  clients: Profile[]
  maxClients: number
}

export const ClientInheritanceTree = ({
  activeAddons,
  clients,
  maxClients,
}: ClientInheritanceTreeProps) => {
  const activeCount = clients.filter((c) => (c.client_state || 'active') === 'active').length
  const frozenCount = clients.filter((c) => c.client_state === 'frozen').length
  const totalOccupiedSeats = activeCount + frozenCount
  const isAtCapacity = totalOccupiedSeats >= maxClients

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Client Add-On Inheritance & Seats</h3>
            <p className="text-xs text-zinc-400">Athletes inherit active modules without consumer paywalls</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-zinc-400">License Capacity</div>
            <div className="font-mono text-sm font-bold text-white">
              {totalOccupiedSeats} / {maxClients} Seats Occupied
            </div>
          </div>
          <div className="h-9 w-24 rounded-full bg-zinc-800 p-1 border border-zinc-700">
            <div
              className={`h-full rounded-full transition-all ${isAtCapacity ? 'bg-rose-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(100, Math.round((totalOccupiedSeats / maxClients) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
          <span className="text-zinc-400">Active Athletes</span>
          <div className="mt-1 text-base font-bold text-emerald-400">{activeCount}</div>
          <p className="mt-0.5 text-[10px] text-zinc-500">1 seat consumed per active client</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
          <span className="text-zinc-400">Frozen Athletes</span>
          <div className="mt-1 text-base font-bold text-cyan-400">{frozenCount}</div>
          <p className="mt-0.5 text-[10px] text-zinc-500">Retains seat while paused</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
          <span className="text-zinc-400">Available Seats</span>
          <div className="mt-1 text-base font-bold text-white">{Math.max(0, maxClients - totalOccupiedSeats)}</div>
          <p className="mt-0.5 text-[10px] text-zinc-500">Ready for instant onboarding</p>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
          Features Currently Cascading to All Linked Athletes
        </h4>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ADDON_CATALOG.filter((a) => !a.key.startsWith('client_seats_')).map((addon) => {
            const isActive = activeAddons.includes(addon.key)
            return (
              <div
                key={addon.key}
                className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs"
              >
                {isActive ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-zinc-600 shrink-0" />
                )}
                <div className="min-w-0">
                  <div
                    className={`font-semibold truncate ${
                      isActive ? 'text-white' : 'text-zinc-500'
                    }`}
                  >
                    {addon.title}
                  </div>
                  <span className="text-[10px] text-zinc-500 block">
                    {isActive ? 'Cascading to clients' : 'Locked'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

