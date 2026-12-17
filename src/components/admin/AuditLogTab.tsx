import React, { useEffect, useState, useCallback } from 'react'
import { FileText, Loader2, RefreshCw } from 'lucide-react'
import { adminService, type AuditLogEntry } from '../../services/adminService'

const ACTION_BADGE: Record<string, string> = {
  ban_user: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  unban_user: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  grant_trial: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  revoke_trial: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  toggle_system_ai: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  generate_weekly_report: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  send_test_push: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  set_user_tier: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
}

const ACTION_LABEL: Record<string, string> = {
  ban_user: 'Account Suspended',
  unban_user: 'Account Reinstated',
  grant_trial: 'Trial Granted',
  revoke_trial: 'Trial Revoked',
  toggle_system_ai: 'System Switch',
  generate_weekly_report: 'Weekly Report Trigger',
  send_test_push: 'Test Push Dispatched',
  set_user_tier: 'Tier Switched',
}

export const AuditLogTab: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadLogs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminService.getAuditLogs()
      setLogs(res.logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit log.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-text border border-accent-border">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">Immutable Audit Log</h3>
            <p className="text-xs text-ink-secondary">Latest 50 administrative actions recorded server-side.</p>
          </div>
        </div>
        <button type="button" onClick={loadLogs} disabled={loading} className="rounded-xl border border-hairline bg-surface-subtle p-2 text-ink-secondary hover:text-ink hover:border-strong" title="Refresh audit log">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && <p className="text-xs text-rose-500">{error}</p>}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-accent-text" />
          <span className="text-xs">Loading audit trail...</span>
        </div>
      ) : logs.length === 0 ? (
        <div className="py-12 text-center text-xs text-ink-secondary">No administrative actions have been recorded yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-hairline text-[11px] uppercase tracking-wider text-ink-muted">
                <th className="py-3 pr-4 font-semibold">Timestamp (UK)</th>
                <th className="py-3 px-4 font-semibold">Administrator</th>
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Target Account</th>
                <th className="py-3 pl-4 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {logs.map((entry) => (
                <tr key={entry.id} className="hover:bg-surface-subtle/50">
                  <td className="py-3 pr-4 whitespace-nowrap font-mono tabular-nums text-[11px] text-ink-secondary">
                    {new Date(entry.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'medium' })}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-ink">{entry.admin_name || 'Administrator'}</div>
                    <div className="text-[11px] text-ink-muted font-mono">{entry.admin_email || entry.admin_id}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${ACTION_BADGE[entry.action] || 'bg-surface-subtle text-ink-secondary border-hairline'}`}>
                      {ACTION_LABEL[entry.action] || entry.action}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {entry.target_user_id ? (
                      <>
                        <div className="font-medium text-ink">{entry.target_name || 'Account'}</div>
                        <div className="text-[11px] text-ink-muted font-mono">{entry.target_email || entry.target_user_id}</div>
                      </>
                    ) : <span className="text-ink-muted">Platform Global</span>}
                  </td>
                  <td className="py-3 pl-4 font-mono text-[11px] text-ink-secondary max-w-xs truncate">
                    {JSON.stringify(entry.details)}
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
