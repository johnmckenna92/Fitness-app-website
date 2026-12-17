import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react'
import type { Tables } from '../../types/database'
import { ADDON_SUITES, isAddonSuiteActive } from './addonCatalog'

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
    <div className="rounded-xl border border-hairline bg-surface p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent-text border border-accent-border">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Client Add-On Inheritance & Seats</h3>
            <p className="text-xs text-ink-secondary">Athletes inherit active modules without consumer paywalls</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-ink-secondary">Licence Capacity</div>
            <div className="font-mono tabular-nums text-sm font-bold text-ink">
              {totalOccupiedSeats} / {maxClients} Seats Occupied
            </div>
          </div>
          <div className="h-9 w-24 rounded-full bg-surface-subtle p-1 border border-hairline">
            <div
              className={`h-full rounded-full transition-all ${isAtCapacity ? 'bg-rose-500' : 'bg-accent'}`}
              style={{ width: `${Math.min(100, Math.round((totalOccupiedSeats / maxClients) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
          <span className="text-ink-secondary">Active Athletes</span>
          <div className="mt-1 text-base font-bold tabular-nums text-accent-text">{activeCount}</div>
          <p className="mt-0.5 text-[10px] text-ink-muted">1 seat consumed per active client</p>
        </div>
        <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
          <span className="text-ink-secondary">Frozen Athletes</span>
          <div className="mt-1 text-base font-bold tabular-nums text-sky-500">{frozenCount}</div>
          <p className="mt-0.5 text-[10px] text-ink-muted">Retains seat while paused</p>
        </div>
        <div className="rounded-xl border border-hairline bg-surface-subtle p-3">
          <span className="text-ink-secondary">Available Seats</span>
          <div className="mt-1 text-base font-bold tabular-nums text-ink">{Math.max(0, maxClients - totalOccupiedSeats)}</div>
          <p className="mt-0.5 text-[10px] text-ink-muted">Ready for instant onboarding</p>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-3">
          Features Currently Cascading to All Linked Athletes
        </h4>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ADDON_SUITES.map((addon) => {
            const isActive = isAddonSuiteActive(activeAddons, addon.key)
            return (
              <div
                key={addon.key}
                className="flex items-center gap-2.5 rounded-xl border border-hairline bg-surface-subtle p-3 text-xs"
              >
                {isActive ? (
                  <CheckCircle2 className="h-4 w-4 text-accent-text shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-ink-muted shrink-0" />
                )}
                <div className="min-w-0">
                  <div
                    className={`font-semibold truncate ${
                      isActive ? 'text-ink' : 'text-ink-muted'
                    }`}
                  >
                    {addon.title}
                  </div>
                  <span className="text-[10px] text-ink-muted block">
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

