import React, { useState } from 'react'
import { Power, X, Loader2, AlertTriangle } from 'lucide-react'

interface AdminKillSwitchModalProps {
  isOpen: boolean
  currentEnabled: boolean
  onClose: () => void
  onConfirm: (nextEnabled: boolean) => Promise<void>
}

export const AdminKillSwitchModal: React.FC<AdminKillSwitchModalProps> = ({
  isOpen,
  currentEnabled,
  onClose,
  onConfirm,
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const nextEnabled = !currentEnabled

  const handleConfirm = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await onConfirm(nextEnabled)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update system switch.')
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
                nextEnabled
                  ? 'bg-accent-soft border-accent-border text-accent-text'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
              }`}
            >
              {nextEnabled ? <Power className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">
                {nextEnabled ? 'Restore Smart Assistant' : 'Pause Smart Assistant Globally'}
              </h3>
              <p className="text-xs text-ink-secondary">
                Platform-wide operational control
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

        <p className="text-xs leading-relaxed text-ink-secondary">
          {nextEnabled
            ? 'Re-enabling this switch will immediately restore MacroStack Coach, Smart Recipe Scanner, and automated meal suggestions for all eligible users.'
            : 'Pausing this switch will immediately halt all MacroStack Coach, Smart Recipe Scanner, and automated meal suggestion calls across every workspace. Users will receive a clinical maintenance notice.'}
        </p>

        {error && (
          <p className="text-xs text-rose-500">{error}</p>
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
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              nextEnabled
                ? 'bg-accent text-on-accent hover:bg-accent-hover'
                : 'bg-rose-500 text-white hover:bg-rose-400'
            } disabled:opacity-60`}
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{nextEnabled ? 'Confirm Restore' : 'Confirm Global Pause'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
