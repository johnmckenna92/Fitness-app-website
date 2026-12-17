import React, { useEffect, useState, useCallback } from 'react'
import { Activity, Loader2, ShieldAlert, RefreshCw } from 'lucide-react'
import { adminService, type UsageLeaderboardRow } from '../../services/adminService'

const FEATURE_LABELS: Record<string, string> = {
  coach: 'Coach Chat',
  vision_meal: 'Meal Scanner',
  help_assistant: 'Help Desk',
  shopping_optimiser: 'Shopping Optimiser',
}

interface UsageMonitorTabProps {
  onSuspendRequest?: (row: UsageLeaderboardRow) => void
}

export const UsageMonitorTab: React.FC<UsageMonitorTabProps> = ({ onSuspendRequest }) => {
  const [period, setPeriod] = useState<'daily' | 'monthly'>('daily')
  const [rows, setRows] = useState<UsageLeaderboardRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadLeaderboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminService.getUsageLeaderboard(period)
      setRows(res.leaderboard)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load usage leaderboard.')
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500 border border-sky-500/20">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Usage &amp; Abuse Monitor</h3>
            <p className="text-xs text-ink-secondary">Accounts ranked by smart feature call volume.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-hairline bg-surface-subtle p-1">
            {([{ id: 'daily', label: 'Today (UTC)' }, { id: 'monthly', label: 'Last 30 Days' }] as const).map((opt) => (
              <button key={opt.id} type="button" onClick={() => setPeriod(opt.id)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${period === opt.id ? 'bg-accent text-on-accent' : 'text-ink-secondary hover:text-ink'}`}>
                {opt.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={loadLeaderboard} disabled={loading} className="rounded-xl border border-hairline bg-surface-subtle p-2 text-ink-secondary hover:text-ink hover:border-strong" title="Refresh">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
      {error && <p className="text-xs text-rose-500">{error}</p>}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-accent-text" />
          <span className="text-xs">Loading usage telemetry...</span>
        </div>
      ) : rows.length === 0 ? (
        <div className="py-12 text-center text-xs text-ink-secondary">No recorded smart feature usage for this period.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline text-[11px] uppercase tracking-wider text-ink-muted">
                <th className="py-3 pr-4 font-semibold">Account</th>
                <th className="py-3 px-4 font-semibold">Tier</th>
                <th className="py-3 px-4 font-semibold">Breakdown</th>
                <th className="py-3 px-4 font-semibold text-right">Calls</th>
                <th className="py-3 pl-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {rows.map((row) => (
                <tr key={row.user_id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-ink">{row.full_name || 'Unnamed Account'}</div>
                    <div className="text-[11px] text-ink-muted font-mono">{row.email || row.user_id}</div>
                  </td>
                  <td className="py-3 px-4 capitalize">
                    <span className="rounded-full border border-hairline bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                      {row.role === 'trainer' ? 'Trainer' : row.subscription_tier === 'athlete' ? 'Pro' : row.subscription_tier}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(row.by_feature).map(([feat, count]) => (
                        <span key={feat} className="rounded-md bg-surface-subtle border border-hairline px-2 py-0.5 text-[11px] text-ink-secondary">
                          {FEATURE_LABELS[feat] || feat}: <strong className="font-mono tabular-nums text-ink">{count}</strong>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-ink">{row.total_calls}</td>
                  <td className="py-3 pl-4 text-right">
                    {row.is_banned ? (
                      <span className="rounded-full bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-500">Suspended</span>
                    ) : onSuspendRequest ? (
                      <button type="button" onClick={() => onSuspendRequest(row)} className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/20">
                        <ShieldAlert className="h-3 w-3" />
                        <span>Suspend</span>
                      </button>
                    ) : null}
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
