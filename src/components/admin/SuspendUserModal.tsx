import React, { useState } from 'react'
import { ShieldAlert, ShieldCheck, X, Loader2 } from 'lucide-react'
import type { AdminUserRow } from '../../services/adminService'

interface SuspendUserModalProps {
  user: AdminUserRow | null
  onClose: () => void
  onConfirm: (params: {
    target_user_id: string
    is_banned: boolean
    banned_reason?: string
  }) => Promise<void>
}

export const SuspendUserModal: React.FC<SuspendUserModalProps> = ({
  user,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  const willSuspend = !user.is_banned

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (willSuspend && !reason.trim()) {
      setError('Please enter a concise suspension reason.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await onConfirm({
        target_user_id: user.id,
        is_banned: willSuspend,
        banned_reason: willSuspend ? reason.trim() : undefined,
      })
      setReason('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update account status.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 space-y-5 text-ink">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                willSuspend
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                  : 'bg-accent-soft border-accent-border text-accent-text'
              }`}
            >
              {willSuspend ? (
                <ShieldAlert className="h-5 w-5" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">
                {willSuspend ? 'Suspend Account' : 'Reinstate Account'}
              </h3>
              <p className="text-xs text-ink-secondary truncate max-w-[240px]">
                {user.full_name || user.email || user.id}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1 text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {willSuspend ? (
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Suspension Reason (Recorded in Audit Log)
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="e.g. Automated quota abuse or terms violation"
                className={`w-full rounded-xl border bg-input px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none transition-colors ${
                  error ? 'border-rose-500 focus:border-rose-500' : 'border-input-border focus:border-accent'
                }`}
              />
              {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs leading-relaxed text-ink-secondary">
                Reinstating this account will immediately lift the suspension and restore access to MacroStack services.
                {user.banned_reason && (
                  <span className="mt-2 block rounded-xl border border-hairline bg-surface-subtle p-2.5 text-ink-secondary">
                    Previous reason: {user.banned_reason}
                  </span>
                )}
              </p>
              {error && <p className="text-xs text-rose-500">{error}</p>}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-hairline bg-surface-subtle px-4 py-2 text-xs font-semibold text-ink-secondary hover:text-ink hover:border-strong"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                willSuspend
                  ? 'bg-rose-500 text-white hover:bg-rose-400'
                  : 'bg-accent text-on-accent hover:bg-accent-hover'
              } disabled:opacity-60`}
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{willSuspend ? 'Confirm Suspension' : 'Confirm Reinstatement'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
