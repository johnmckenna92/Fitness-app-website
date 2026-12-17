import React, { useState } from 'react'
import { Zap, X, Loader2, RotateCcw } from 'lucide-react'
import type { AdminUserRow } from '../../services/adminService'

interface GrantTrialModalProps {
  user: AdminUserRow | null
  onClose: () => void
  onGrant: (params: {
    target_user_id: string
    mode: 'grant' | 'revoke'
    tier?: 'pro'
    duration_days?: 7 | 30 | 3650
  }) => Promise<void>
}

export const GrantTrialModal: React.FC<GrantTrialModalProps> = ({ user, onClose, onGrant }) => {
  const [duration, setDuration] = useState<7 | 30 | 3650>(7)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  const submitGrant = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onGrant({ target_user_id: user.id, mode: 'grant', tier: 'pro', duration_days: duration })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grant complimentary access.')
    } finally {
      setSubmitting(false)
    }
  }

  const submitRevoke = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await onGrant({ target_user_id: user.id, mode: 'revoke' })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke trial.')
    } finally {
      setSubmitting(false)
    }
  }

  const pillCls = (active: boolean) =>
    `rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
      active
        ? 'border-accent-border bg-accent-soft text-accent-text'
        : 'border-hairline bg-surface-subtle text-ink-secondary hover:text-ink hover:border-strong'
    }`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 space-y-5 text-ink">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft border border-accent-border text-accent-text">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">Manage Complimentary Trial</h3>
              <p className="text-xs text-ink-secondary truncate max-w-[240px]">
                {user.full_name || user.email || user.id}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} className="rounded-lg p-1 text-ink-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submitGrant} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-2">Target Membership Tier</label>
            <div className="rounded-xl border border-accent-border bg-accent-soft px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-accent-text">Pro</span>
              <span className="text-[11px] text-ink-secondary">Standard complimentary tier</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-2">Duration</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { days: 7 as const, label: '7 Days' },
                { days: 30 as const, label: '30 Days' },
                { days: 3650 as const, label: 'Lifetime Comp' },
              ].map((opt) => (
                <button key={opt.days} type="button" onClick={() => setDuration(opt.days)} className={pillCls(duration === opt.days)}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <div className="flex items-center justify-between gap-2 pt-2">
            {user.has_active_trial ? (
              <button type="button" onClick={submitRevoke} disabled={submitting} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 disabled:opacity-60">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Revoke Trial</span>
              </button>
            ) : <span />}
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl border border-hairline bg-surface-subtle px-4 py-2 text-xs font-semibold text-ink-secondary hover:text-ink hover:border-strong">Cancel</button>
              <button type="submit" disabled={submitting} className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-on-accent hover:bg-accent-hover disabled:opacity-60 transition-colors">
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Grant Access</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
