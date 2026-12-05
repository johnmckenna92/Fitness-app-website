import React, { useState } from 'react'
import { Zap, X, Loader2, RotateCcw } from 'lucide-react'
import type { AdminUserRow } from '../../services/adminService'

interface GrantTrialModalProps {
  user: AdminUserRow | null
  onClose: () => void
  onGrant: (params: {
    target_user_id: string
    mode: 'grant' | 'revoke'
    tier?: 'pro' | 'athlete'
    duration_days?: 7 | 30 | 3650
  }) => Promise<void>
}

export const GrantTrialModal: React.FC<GrantTrialModalProps> = ({ user, onClose, onGrant }) => {
  const [tier, setTier] = useState<'pro' | 'athlete'>(user?.trial_tier || 'pro')
  const [duration, setDuration] = useState<7 | 30 | 3650>(7)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  const submitGrant = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onGrant({ target_user_id: user.id, mode: 'grant', tier, duration_days: duration })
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
    `rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
      active
        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
        : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
    }`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Manage Complimentary Trial</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[240px]">
                {user.full_name || user.email || user.id}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} className="rounded-lg p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submitGrant} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Target Membership Tier</label>
            <div className="grid grid-cols-2 gap-2">
              {(['pro', 'athlete'] as const).map((t) => (
                <button key={t} type="button" onClick={() => setTier(t)} className={`${pillCls(tier === t)} capitalize`}>{t}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Duration</label>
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

          {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500">{error}</div>}

          <div className="flex items-center justify-between gap-2 pt-2">
            {user.has_active_trial ? (
              <button type="button" onClick={submitRevoke} disabled={submitting} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 disabled:opacity-60">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Revoke Trial</span>
              </button>
            ) : <span />}
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800">Cancel</button>
              <button type="submit" disabled={submitting} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-60">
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
